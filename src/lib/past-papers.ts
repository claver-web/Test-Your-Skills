import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { catalogQuestions } from "./community";
import { DATA_DIR } from "./data-dir";
import { readLabel } from "./source-label";

/**
 * Past question papers, kept in real tables: data/past-papers.db (SQLite, one file, no server needed).
 *   papers         one row for each question paper: board, exam, stage, paper, year, session, exam date, sources
 *   questions      one row for each MCQ in a paper, with its answer and where that answer came from
 *   past_questions a view that joins the two, handy for looking things up
 */
export type AnswerFrom = "official" | "ai" | "upload";
/** ready: used in mock tests. check: waiting for the admin, because there is no official answer or the AI got a different one. left_out: needs a figure, was dropped, or was rejected. */
export type RowStatus = "ready" | "check" | "left_out";

export interface PaperRow {
  id: string;
  board: string;
  /** Matches an id in exams.ts where there is one, for example "nda". */
  exam_id: string;
  exam: string;
  stage: string;
  paper: string;
  year: number | null;
  session: string;
  exam_date: string;
  series: string;
  total: number | null;
  origin: "official" | "upload";
  paper_url: string;
  key_url: string;
}
export interface QuestionRow {
  paper_id: string;
  number: number;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  answer: string;
  answer_from: AnswerFrom;
  /** What the AI would answer. Beside an official answer, it shows whether the key was matched to the right paper. */
  ai_answer: string;
  explanation: string;
  subject: string;
  topic: string;
  difficulty: string;
  status: RowStatus;
}

const FILE = path.join(DATA_DIR, "past-papers.db");
const g = globalThis as unknown as { __papers?: DatabaseSync };

export function db(): DatabaseSync {
  if (g.__papers) return g.__papers;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const d = new DatabaseSync(FILE);
  // The nightly job and the website may use the file at the same time.
  d.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 8000;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS papers (
      id TEXT PRIMARY KEY, board TEXT NOT NULL, exam_id TEXT NOT NULL, exam TEXT NOT NULL, stage TEXT NOT NULL, paper TEXT NOT NULL,
      year INTEGER, session TEXT NOT NULL DEFAULT '', exam_date TEXT NOT NULL DEFAULT '', series TEXT NOT NULL DEFAULT '', total INTEGER,
      origin TEXT NOT NULL CHECK (origin IN ('official', 'upload')), paper_url TEXT NOT NULL DEFAULT '', key_url TEXT NOT NULL DEFAULT '',
      imported_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY, paper_id TEXT NOT NULL REFERENCES papers(id) ON DELETE CASCADE, number INTEGER NOT NULL,
      question TEXT NOT NULL, option_a TEXT NOT NULL, option_b TEXT NOT NULL, option_c TEXT NOT NULL, option_d TEXT NOT NULL,
      answer TEXT NOT NULL CHECK (answer IN ('A', 'B', 'C', 'D', '')), answer_from TEXT NOT NULL CHECK (answer_from IN ('official', 'ai', 'upload')),
      ai_answer TEXT NOT NULL DEFAULT '', explanation TEXT NOT NULL DEFAULT '', subject TEXT NOT NULL, topic TEXT NOT NULL, difficulty TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('ready', 'check', 'left_out')), UNIQUE (paper_id, number)
    );
    CREATE INDEX IF NOT EXISTS questions_status ON questions (status, paper_id);
    CREATE VIEW IF NOT EXISTS past_questions AS
      SELECT q.id, p.board, p.exam, p.stage, p.paper, p.year, p.session, p.exam_date, q.number, q.question, q.option_a, q.option_b, q.option_c, q.option_d,
             q.answer, q.answer_from, q.subject, q.topic, q.difficulty, q.explanation, q.status, p.origin, p.paper_url, p.key_url
      FROM questions q JOIN papers p ON p.id = q.paper_id;
  `);
  return (g.__papers = d);
}

/** Save a whole paper at once: all of it, or none of it. */
export function savePaper(p: PaperRow, rows: QuestionRow[]): void {
  const d = db();
  const cols = ["id", "board", "exam_id", "exam", "stage", "paper", "year", "session", "exam_date", "series", "total", "origin", "paper_url", "key_url"] as const;
  const qcols = ["paper_id", "number", "question", "option_a", "option_b", "option_c", "option_d", "answer", "answer_from", "ai_answer", "explanation", "subject", "topic", "difficulty", "status"] as const;
  d.exec("BEGIN IMMEDIATE");
  try {
    d.prepare("DELETE FROM papers WHERE id = ?").run(p.id);
    d.prepare(`INSERT INTO papers (${cols.join()}) VALUES (${cols.map(() => "?").join()})`).run(...cols.map((c) => p[c]));
    const add = d.prepare(`INSERT INTO questions (${qcols.join()}) VALUES (${qcols.map(() => "?").join()})`);
    for (const r of rows) add.run(...qcols.map((c) => r[c]));
    d.exec("COMMIT");
  } catch (e) {
    d.exec("ROLLBACK");
    throw e;
  }
}

export const hasPaper = (id: string): boolean => !!db().prepare("SELECT 1 FROM papers WHERE id = ?").get(id);

type Joined = QuestionRow & Pick<PaperRow, "board" | "exam_id" | "exam" | "stage" | "paper" | "year" | "session" | "exam_date" | "paper_url"> & { id: number };
const JOINED = `SELECT q.*, p.board, p.exam_id, p.exam, p.stage, p.paper, p.year, p.session, p.exam_date, p.paper_url FROM questions q JOIN papers p ON p.id = q.paper_id WHERE p.origin = 'official'`;

/** Official-paper questions a mock test may use. */
export const readyQuestions = (): Joined[] => db().prepare(`${JOINED} AND q.status = 'ready'`).all() as unknown as Joined[];
/** Questions the admin has not checked yet. */
export const toCheck = (limit = 300): Joined[] => db().prepare(`${JOINED} AND q.status = 'check' ORDER BY p.year DESC, p.id, q.number LIMIT ?`).all(limit) as unknown as Joined[];
export const countToCheck = (): number => (db().prepare(`SELECT count(*) AS n FROM questions WHERE status = 'check'`).get() as { n: number }).n;

export function settleRows(ids: number[], approve: boolean): number {
  const run = db().prepare("UPDATE questions SET status = ? WHERE id = ? AND status = 'check'");
  return ids.reduce((n, id) => n + Number(run.run(approve ? "ready" : "left_out", id).changes), 0);
}

export interface PaperSummary extends PaperRow {
  questions: number;
  ready: number;
  waiting: number;
  official: number;
}
export const listPapers = (origin: PaperRow["origin"]): PaperSummary[] =>
  db()
    .prepare(
      `SELECT p.*, count(q.id) AS questions, coalesce(sum(q.status = 'ready'), 0) AS ready, coalesce(sum(q.status = 'check'), 0) AS waiting, coalesce(sum(q.answer_from = 'official'), 0) AS official
       FROM papers p LEFT JOIN questions q ON q.paper_id = p.id WHERE p.origin = ? GROUP BY p.id ORDER BY p.year DESC, p.exam, p.session, p.paper`,
    )
    .all(origin) as unknown as PaperSummary[];

export const paperId = (...parts: (string | number | null)[]): string => createHash("sha1").update(parts.join("|")).digest("hex").slice(0, 16);

/**
 * Copy the shared bank's past questions into the tables too, sorted by exam, tier, date and shift as read from their
 * labels. Questions whose label names no exam are left in the bank only. Safe to run again: it rebuilds these rows.
 */
export function syncUploads(): { papers: number; questions: number } {
  const groups = new Map<string, { paper: PaperRow; rows: QuestionRow[] }>();
  for (const q of catalogQuestions()) {
    const l = q.options.length === 4 ? readLabel(q.sourceName) : null;
    const year = l?.date ? Number(l.date.slice(0, 4)) : q.year;
    if (!l || !year) continue;
    const id = paperId("bank", l.examId, l.stage, year, l.date, l.shift);
    let g = groups.get(id);
    if (!g) {
      const paper: PaperRow = { id, board: q.exam && q.exam !== "Other" ? q.exam : "SSC", exam_id: l.examId, exam: l.exam, stage: l.stage, paper: l.stage, year, session: l.shift && `Shift ${l.shift}`, exam_date: l.date, series: "", total: null, origin: "upload", paper_url: "", key_url: "" };
      groups.set(id, (g = { paper, rows: [] }));
    }
    const [a, b, c, d] = q.options;
    g.rows.push({ paper_id: id, number: g.rows.length + 1, question: q.text, option_a: a, option_b: b, option_c: c, option_d: d, answer: "ABCD"[q.answerIndex] as QuestionRow["answer"], answer_from: q.answerFromSource ? "upload" : "ai", ai_answer: "", explanation: q.explanation, subject: q.subject, topic: q.topic, difficulty: q.difficulty, status: "ready" });
  }
  db().prepare("DELETE FROM papers WHERE origin = 'upload'").run();
  let questions = 0;
  for (const g of groups.values()) {
    savePaper(g.paper, g.rows);
    questions += g.rows.length;
  }
  return { papers: groups.size, questions };
}
