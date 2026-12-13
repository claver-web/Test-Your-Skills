import { filterQuestions, getDB, mutate, uid } from "./db";
import { currentUserId } from "./scope";
import { computeStats } from "./stats";
import type { Question, QuestionFilters, Session } from "./types";

export type Pool = "all" | "unattempted" | "wrong" | "weak";

export interface CreateSessionInput {
  filters: QuestionFilters;
  count: number;
  mode: "practice" | "test";
  durationMin?: number;
  negativeMarking?: number;
  pool?: Pool;
  title?: string;
  /** Restrict to these question ids (e.g. retry the mistakes from one session). */
  questionIds?: string[];
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function createSession(input: CreateSessionInput): Session | { error: string } {
  const db = getDB();
  let pool = filterQuestions(db, input.filters);
  if (input.questionIds) {
    const only = new Set(input.questionIds);
    pool = pool.filter((q) => only.has(q.id));
  }
  const stats = computeStats(db);

  if (input.pool === "wrong") {
    const wrong = new Set(stats.wrongQuestionIds);
    pool = pool.filter((q) => wrong.has(q.id));
  } else if (input.pool === "unattempted") {
    const done = new Set(db.attempts.filter((a) => a.selected !== null).map((a) => a.questionId));
    pool = pool.filter((q) => !done.has(q.id));
  } else if (input.pool === "weak") {
    const weak = new Set(stats.weakTopics.map((t) => t.key));
    pool = pool.filter((q) => weak.has(q.topic));
  }
  if (!pool.length) {
    return { error: "No questions match these filters. Try widening them or uploading more PDFs." };
  }

  const count = Math.max(1, Math.min(input.count || 10, pool.length, 200));
  const picked = shuffle(pool).slice(0, count);
  const mode = input.mode;
  const now = new Date().toISOString();
  const session: Session = {
    id: uid(),
    title:
      input.title ||
      (input.filters.subject
        ? `${input.filters.subject}${input.filters.topic ? " · " + input.filters.topic : ""}`
        : "Mixed practice"),
    mode,
    questionIds: picked.map((q) => q.id),
    durationSec: mode === "test" ? Math.round((input.durationMin ?? Math.ceil(count * 0.75)) * 60) : null,
    negativeMarking: mode === "test" ? (input.negativeMarking ?? 0) : 0,
    createdAt: now,
    startedAt: now,
    finishedAt: null,
    answers: {},
  };
  mutate((d) => {
    d.sessions.push(session);
  });
  return session;
}

export interface ClientQuestion {
  id: string;
  text: string;
  options: string[];
  subject: string;
  topic: string;
  difficulty: string;
  exam: string | null;
  year: number | null;
  sourceName: string;
  sourceUrl: string | null;
  source: string;
  /** Who added it, when another account shared it. */
  addedBy?: string;
  /** private / free / paid, when the question is in the community pool. */
  access?: string;
  /** Only present once the answer may be revealed */
  reveal?: { answerIndex: number; explanation: string; answerFromSource: boolean };
}

export function canReveal(s: Session, qid: string): boolean {
  if (s.finishedAt) return true;
  if (s.mode === "practice") {
    const sel = s.answers[qid]?.selected;
    return sel !== undefined && sel !== null;
  }
  return false;
}

export function toClientQuestion(q: Question, reveal: boolean): ClientQuestion {
  return {
    id: q.id,
    text: q.text,
    options: q.options,
    subject: q.subject,
    topic: q.topic,
    difficulty: q.difficulty,
    exam: q.exam,
    year: q.year,
    sourceName: q.sourceName,
    sourceUrl: q.sourceUrl,
    source: q.source,
    addedBy: q.community && q.community.ownerId !== currentUserId() ? q.community.ownerName : undefined,
    access: q.community?.access,
    ...(reveal
      ? { reveal: { answerIndex: q.answerIndex, explanation: q.explanation, answerFromSource: q.answerFromSource } }
      : {}),
  };
}

export function recordAnswer(
  sessionId: string,
  qid: string,
  selected: number | null,
  timeSec: number,
  flagged?: boolean,
) {
  return mutate((db) => {
    const s = db.sessions.find((x) => x.id === sessionId);
    const q = db.questions.find((x) => x.id === qid);
    if (!s || !q || !s.questionIds.includes(qid)) return { error: "Not found" as const };
    if (s.finishedAt) return { error: "Session already finished" as const };
    const prev = s.answers[qid];
    if (s.mode === "practice" && prev && prev.selected !== undefined && prev.selected !== null) {
      return { ok: true as const, session: s, q }; // practice answers are final once revealed
    }
    s.answers[qid] = { selected, timeSec: Math.max(0, Math.round(timeSec)), flagged: flagged ?? prev?.flagged };
    if (s.mode === "practice" && selected !== null) {
      db.attempts.push({
        id: uid(),
        questionId: qid,
        selected,
        correct: selected === q.answerIndex,
        timeSec: s.answers[qid].timeSec,
        mode: "practice",
        sessionId: s.id,
        at: new Date().toISOString(),
      });
    }
    return { ok: true as const, session: s, q };
  });
}

export function finishSession(sessionId: string) {
  return mutate((db) => {
    const s = db.sessions.find((x) => x.id === sessionId);
    if (!s) return null;
    if (s.finishedAt) return s;
    const at = new Date().toISOString();
    s.finishedAt = at;
    if (s.mode === "test") {
      for (const qid of s.questionIds) {
        const q = db.questions.find((x) => x.id === qid);
        if (!q) continue;
        const a = s.answers[qid] ?? { selected: null, timeSec: 0 };
        db.attempts.push({
          id: uid(),
          questionId: qid,
          selected: a.selected ?? null,
          correct: a.selected === q.answerIndex,
          timeSec: a.timeSec,
          mode: "test",
          sessionId: s.id,
          at,
        });
      }
    }
    return s;
  });
}

export function scoreSession(s: Session, qs: Map<string, Question>) {
  let correct = 0,
    wrong = 0,
    skipped = 0,
    time = 0;
  for (const id of s.questionIds) {
    const a = s.answers[id];
    const q = qs.get(id);
    if (!q) continue;
    time += a?.timeSec ?? 0;
    if (!a || a.selected === null || a.selected === undefined) skipped++;
    else if (a.selected === q.answerIndex) correct++;
    else wrong++;
  }
  const score = Math.round((correct - wrong * s.negativeMarking) * 100) / 100;
  return { correct, wrong, skipped, score, total: s.questionIds.length, time };
}
