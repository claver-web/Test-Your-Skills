import { addPrivate, getDB, questionHash, visibleQuestions } from "./db";
import { EXAMS, getExam, SIZES, type Exam, type Paper, type Section, type Size } from "./exams";
import OFFICIAL_QUESTIONS from "@/data/official-questions.json";
import { reasoningQuestions } from "./reasoning";
import { newSession, shuffle } from "./sessions";
import { readLabel } from "./source-label";
import type { Question, Session } from "./types";

/** Builds mock papers in the shape set out in exams.ts, from the questions in the shared bank. */
type Checked = Pick<Question, "exam" | "year" | "options" | "subject" | "topic" | "text">;

/** Can this question be answered by itself? Ones that need a passage or a cloze text we do not have cannot. */
const standsAlone = (q: Checked): boolean =>
  q.options.length === 4 &&
  q.subject !== "Comprehension" &&
  !/cloze|comprehension|passage/i.test(q.topic) &&
  !/\b(the|given|above|following) passage\b/i.test(q.text) &&
  !/^\s*(Q\.?\s*)?\d*[.)]?\s*\(?a\)/i.test(q.text) &&
  !/\(\d{1,3}\)\s*_{2,}/.test(q.text);

/** A past-year question of this board that can be used in a mock test. */
export const usable = (q: Checked, board: string): boolean => q.exam === board && !!q.year && standsAlone(q);


const MIN_QUESTIONS = 10;

/** A question a paper can use, with the exam it was asked in when that is known. */
type Candidate = Question & { examId?: string; official?: boolean };
const OFFICIAL = "official:";

/** What we worked out about each question. Bank questions stay in memory between requests, so this is done once for each. */
const known = new WeakMap<Question, { alone: boolean; examId?: string }>();
function about(q: Question) {
  let k = known.get(q);
  if (!k) known.set(q, (k = { alone: standsAlone(q), examId: q.year ? readLabel(q.sourceName)?.examId : undefined }));
  return k;
}

/** The shared bank's questions, and the official papers shipped with the app (src/data). */
function candidates(): Candidate[] {
  const bank = visibleQuestions(getDB())
    .filter((q) => about(q).alone)
    .map((q): Candidate => ({ ...q, examId: about(q).examId }));
  return [...officialQuestions, ...bank];
}

const officialQuestions = OFFICIAL_QUESTIONS.map((r): Candidate => ({
    id: OFFICIAL + r.id,
    hash: "",
    createdAt: "",
    text: r.question,
    options: [r.option_a, r.option_b, r.option_c, r.option_d],
    answerIndex: "ABCD".indexOf(r.answer),
    explanation: r.explanation,
    subject: r.subject,
    topic: r.topic,
    difficulty: r.difficulty as Question["difficulty"],
    exam: r.board,
    year: r.year,
    source: "web",
    docId: null,
    sourceName: `${r.exam} ${r.year}${r.session ? ` (${r.session})` : ""}, ${r.paper}, question ${r.number}`,
    sourceUrl: r.paper_url,
    answerFromSource: r.answer_from === "official",
    examId: r.exam_id,
    official: true,
  }));

/** Lower is better. 0: asked in this very exam. 1: the same board. 2: another board's paper. 3: other questions. */
const rank = (q: Candidate, exam: Exam) => (q.examId === exam.id ? 0 : q.exam === exam.board && q.year ? 1 : q.year ? 2 : 3);

/** Official questions are shipped with the app, so the ones chosen are copied into the student's own data for the test. */
function keep(qs: Candidate[]): string[] {
  const own = getDB();
  const byHash = new Map(own.questions.map((q) => [q.hash, q.id]));
  const ids = qs.map((q) => (q.official ? byHash.get(questionHash(q.text, q.options)) : q.id));
  const fresh = qs.filter((_, i) => !ids[i]);
  const made = addPrivate(fresh.map(({ id: _id, hash: _hash, createdAt: _at, examId: _exam, official: _official, ...q }) => q));
  let n = 0;
  return ids.map((id) => id ?? made[n++].id);
}

/** Deal the section's subjects in turn, best matches first, so no one subject takes over. */
function fill(section: Section, count: number, pool: Map<string, Candidate[]>): Candidate[] {
  const piles = section.subjects.map((s) => pool.get(s) ?? []);
  const out: Candidate[] = [];
  for (let i = 0; out.length < count && piles.some((p) => i < p.length); i++) for (const p of piles) if (p[i] && out.length < count) out.push(p[i]);
  return out;
}

function pools(exam: Exam, all: Candidate[], random: boolean): Map<string, Candidate[]> {
  const m = new Map<string, Candidate[][]>();
  for (const q of random ? shuffle(all) : all) {
    let piles = m.get(q.subject);
    if (!piles) m.set(q.subject, (piles = [[], [], [], []]));
    piles[rank(q, exam)].push(q);
  }
  return new Map([...m].map(([subject, piles]) => [subject, piles.flat()]));
}

export interface SectionReady extends Section {
  /** How many of `count` can be set today, and how many of those are this board's own past questions. */
  ready: number;
  past: number;
  /** The questions are made by the app's own rules rather than taken from papers. */
  made: boolean;
}
export type PaperReady = Omit<Paper, "sections"> & { sections: SectionReady[] };
export type ExamReady = Omit<Exam, "stages"> & { stages: (Omit<Exam["stages"][number], "papers"> & { papers?: PaperReady[]; sets?: { id: string; name: string }[] })[] };

export function mockExams(): ExamReady[] {
  const all = candidates();
  return EXAMS.map((e) => {
    const pool = pools(e, all, false);
    return {
      ...e,
      stages: e.stages.map((st) =>
        st.kind !== "objective"
          ? st
          : {
              ...st,
              papers: st.papers.map((p) => ({
                ...p,
                sections: p.sections.map((s) => {
                  const got = fill(s, s.count, pool);
                  const made = s.subjects.includes("Reasoning") && got.length < s.count;
                  return { ...s, ready: made ? s.count : got.length, past: got.filter((q) => rank(q, e) <= 1).length, made };
                }),
              })),
            },
      ),
    };
  });
}

export function startMock(examId: string, stageId: string, paperId: string, size: Size): Session | { error: string } {
  const exam = getExam(examId);
  const stage = exam?.stages.find((s) => s.id === stageId);
  const paper = stage?.kind === "objective" ? stage.papers.find((p) => p.id === paperId) : undefined;
  if (!exam || !stage || stage.kind !== "objective" || !paper) return { error: "Choose an exam and a paper from the list." };

  const pool = pools(exam, candidates(), true);
  const parts = paper.sections
    .map((s) => {
      const count = Math.max(1, Math.round(s.count * SIZES[size]));
      const got = fill(s, count, pool);
      if (s.subjects.includes("Reasoning") && got.length < count) got.push(...addPrivate(reasoningQuestions(count - got.length)));
      return { section: s, got };
    })
    .filter((x) => x.got.length > 0);
  const chosen = parts.flatMap((x) => x.got);
  if (chosen.length < MIN_QUESTIONS) return { error: `There are not enough ${exam.name} questions for this paper yet. Upload a past paper to unlock it.` };

  const ids = keep(chosen);
  const full = paper.sections.reduce((n, s) => n + s.count, 0);
  const first = parts[0].section;
  return newSession({
    title: `${exam.name} ${stage.papers.length > 1 ? `${stage.name}: ${paper.name}` : stage.name}`,
    mode: "test",
    questionIds: ids,
    durationSec: Math.round((paper.minutes * 60 * ids.length) / full),
    negativeMarking: first.negative,
    marks: first.marks,
    sections: parts.map(({ section, got }) => ({ name: section.name, count: got.length, marks: section.marks, negative: section.negative })),
    exam: exam.id,
    at: 0,
  });
}
