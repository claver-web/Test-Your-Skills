import { marksAt, totalMarks } from "./marks";
import type { DB } from "./types";
import { visibleQuestions } from "./db";
import { unloadedQuestions } from "./scope";

export interface Bucket {
  key: string;
  attempted: number;
  correct: number;
  accuracy: number;
  avgTime: number;
}

export type TopicBucket = Bucket & { subject: string };

export interface Stats {
  totalQuestions: number;
  attempted: number;
  correct: number;
  skipped: number;
  accuracy: number;
  avgTime: number;
  streakDays: number;
  testsTaken: number;
  bySubject: Bucket[];
  byTopic: TopicBucket[];
  byDifficulty: Bucket[];
  byExam: Bucket[];
  byYear: Bucket[];
  daily: { date: string; attempted: number; correct: number }[];
  weakTopics: TopicBucket[];
  unattempted: number;
  wrongQuestionIds: string[];
  recentSessions: {
    id: string;
    title: string;
    mode: string;
    score: number;
    /** Set for mock tests. */
    exam?: string;
    total: number;
    at: string;
    finished: boolean;
  }[];
}

const pct = (c: number, a: number) => (a ? Math.round((c / a) * 1000) / 10 : 0);
const dayKey = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

export function computeStats(db: DB): Stats {
  const qById = new Map(db.questions.map((q) => [q.id, q]));
  const acc = new Map<string, { a: number; c: number; t: number; meta?: string }>();
  const bump = (bucket: string, key: string, correct: boolean, time: number, meta?: string) => {
    const k = bucket + "|" + key;
    const cur = acc.get(k) ?? { a: 0, c: 0, t: 0, meta };
    cur.a++;
    if (correct) cur.c++;
    cur.t += time;
    acc.set(k, cur);
  };

  let attempted = 0,
    correct = 0,
    skipped = 0,
    timeTotal = 0;
  const days = new Map<string, { attempted: number; correct: number }>();
  const latest = new Map<string, boolean>(); // latest outcome per question

  for (const at of db.attempts) {
    const q = qById.get(at.questionId);
    if (!q) continue;
    if (at.selected === null) {
      skipped++;
      continue;
    }
    attempted++;
    if (at.correct) correct++;
    timeTotal += at.timeSec;
    latest.set(q.id, at.correct);
    bump("subject", q.subject, at.correct, at.timeSec);
    bump("topic", q.topic, at.correct, at.timeSec, q.subject);
    bump("difficulty", q.difficulty, at.correct, at.timeSec);
    if (q.exam) bump("exam", q.exam, at.correct, at.timeSec);
    if (q.year) bump("year", String(q.year), at.correct, at.timeSec);
    const d = dayKey(new Date(at.at));
    const day = days.get(d) ?? { attempted: 0, correct: 0 };
    day.attempted++;
    if (at.correct) day.correct++;
    days.set(d, day);
  }

  const collect = (bucket: string) =>
    [...acc.entries()]
      .filter(([k]) => k.startsWith(bucket + "|"))
      .map(([k, v]) => ({
        key: k.slice(bucket.length + 1),
        attempted: v.a,
        correct: v.c,
        accuracy: pct(v.c, v.a),
        avgTime: Math.round(v.t / v.a),
        subject: v.meta ?? "",
      }));

  const byTopic = collect("topic").sort((a, b) => b.attempted - a.attempted);
  const weakTopics = byTopic
    .filter((t) => t.attempted >= 3 && t.accuracy < 60)
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 8);

  const daily: Stats["daily"] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const k = dayKey(d);
    daily.push({ date: k, ...(days.get(k) ?? { attempted: 0, correct: 0 }) });
  }

  let streak = 0;
  const cursor = new Date();
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  while (days.has(dayKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  const attemptedIds = new Set(latest.keys());
  const recentSessions = [...db.sessions]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 8)
    .map((s) => {
      let score = 0;
      let right = 0;
      for (const [i, id] of s.questionIds.entries()) {
        const q = qById.get(id);
        const a = s.answers[id];
        if (!q || !a || a.selected === null || a.selected === undefined) continue;
        if (a.selected === q.answerIndex) {
          right++;
          score += marksAt(s, i).marks;
        } else score -= marksAt(s, i).negative;
      }
      return {
        id: s.id,
        title: s.title,
        mode: s.mode,
        score: s.mode === "test" ? Math.round(score * 100) / 100 : right,
        total: s.mode === "test" ? totalMarks(s) : s.questionIds.length,
        exam: s.exam,
        at: s.createdAt,
        finished: !!s.finishedAt,
      };
    });

  return {
    totalQuestions: visibleQuestions(db).length + unloadedQuestions(),
    attempted,
    correct,
    skipped,
    accuracy: pct(correct, attempted),
    avgTime: attempted ? Math.round(timeTotal / attempted) : 0,
    streakDays: streak,
    testsTaken: db.sessions.filter((s) => s.mode === "test" && s.finishedAt).length,
    bySubject: collect("subject").sort((a, b) => b.attempted - a.attempted),
    byTopic,
    byDifficulty: collect("difficulty"),
    byExam: collect("exam").sort((a, b) => b.attempted - a.attempted),
    byYear: collect("year").sort((a, b) => Number(b.key) - Number(a.key)),
    daily,
    weakTopics,
    unattempted: visibleQuestions(db).filter((q) => !attemptedIds.has(q.id)).length + unloadedQuestions(),
    wrongQuestionIds: [...latest.entries()].filter(([, ok]) => !ok).map(([id]) => id),
    recentSessions,
  };
}
