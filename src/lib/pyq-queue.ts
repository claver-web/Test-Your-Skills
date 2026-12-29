import fs from "node:fs";
import path from "node:path";
import { runPyqAgent } from "./agent";
import { catalogQuestions } from "./community";
import { DATA_DIR, writeFileAtomic } from "./data-dir";
import { questionHash } from "./db";
import { BOARDS } from "./exams";
import { usable } from "./mock";
import type { Question } from "./types";

/**
 * Past-year questions found on the web by the nightly job (scripts/fetch-past-papers.mjs), waiting for the site
 * admin to check them. Nothing here reaches students until it is approved on /admin/past-papers.
 */
export type Found = Omit<Question, "id" | "hash" | "createdAt">;
export interface PendingQuestion {
  /** The question's content hash. */
  id: string;
  foundAt: string;
  q: Found;
}
export interface FetchRun {
  at: string;
  exam: string;
  target: string;
  added: number;
  /** Found but not kept: already known, or missing a year, source or option. */
  dropped: number;
  error?: string;
}
interface Queue {
  pending: PendingQuestion[];
  rejected: string[];
  runs: FetchRun[];
  /** How many searches each exam has had, which decides what to look for next. */
  cursor: Record<string, number>;
}

const FILE = path.join(DATA_DIR, "pyq-queue.json");

export function readQueue(): Queue {
  const empty: Queue = { pending: [], rejected: [], runs: [], cursor: {} };
  if (!fs.existsSync(FILE)) return empty;
  return { ...empty, ...(JSON.parse(fs.readFileSync(FILE, "utf8")) as Partial<Queue>) };
}

/** Read, change and save in one go, so the job and the admin page do not undo each other's work. */
function update<T>(fn: (q: Queue) => T): T {
  const queue = readQueue();
  const out = fn(queue);
  writeFileAtomic(FILE, JSON.stringify(queue));
  return out;
}

/** What to search for. Subjects change every night, then papers, then years, so runs keep finding new questions. */
const TARGETS: Record<string, { papers: string[]; subjects: string[] }> = {
  SSC: { papers: ["SSC CGL Tier 1", "SSC CHSL Tier 1", "SSC MTS", "SSC CPO"], subjects: ["Reasoning", "General Science", "Quantitative Aptitude", "History", "Polity", "Geography"] },
  UPSC: { papers: ["UPSC Civil Services Prelims General Studies Paper 1"], subjects: ["Polity", "History", "Geography", "Economy", "Environment", "General Science", "Art & Culture"] },
  Railway: { papers: ["RRB NTPC CBT 1", "RRB Group D", "RRB ALP", "RRB JE CBT 1"], subjects: ["General Science", "Reasoning", "Quantitative Aptitude", "Static GK", "History", "Polity"] },
  Banking: { papers: ["IBPS PO Prelims", "SBI PO Prelims", "IBPS Clerk Prelims", "SBI Clerk Prelims"], subjects: ["Reasoning", "Quantitative Aptitude", "English"] },
  "State PSC": { papers: ["BPSC Prelims", "UPPSC Prelims", "MPPSC Prelims", "RPSC RAS Prelims", "MPSC Prelims"], subjects: ["History", "Polity", "Geography", "Economy", "General Science"] },
  Defence: { papers: ["CDS", "NDA General Ability Test", "AFCAT"], subjects: ["History", "Geography", "General Science", "Polity", "Quantitative Aptitude", "English"] },
};
const YEARS_BACK = 7;

function nextTarget(exam: string, n: number) {
  const { papers, subjects } = TARGETS[exam];
  const subject = subjects[n % subjects.length];
  const paper = papers[Math.floor(n / subjects.length) % papers.length];
  const year = new Date().getFullYear() - 1 - (Math.floor(n / (subjects.length * papers.length)) % YEARS_BACK);
  return { subject, paper, year };
}

/** One search for one exam. Good finds join the queue; everything else is only counted. */
export async function fetchForExam(exam: string, log: (m: string) => void): Promise<FetchRun> {
  const { subject, paper, year } = nextTarget(exam, readQueue().cursor[exam] ?? 0);
  const run: FetchRun = { at: new Date().toISOString(), exam, target: `${paper} ${year}, ${subject}`, added: 0, dropped: 0 };
  let found: Found[] = [];
  try {
    // The year goes in the exam name, not in `year`: that field would stamp it on questions whose page gives no year.
    await runPyqAgent({ exam: `${paper} ${year}`, subject, topic: "any, but skip questions that need a figure, table or passage", count: 25 }, (e) => {
      if (e.type === "result") found = e.questions;
      else log(e.message);
    });
  } catch (e) {
    const m = (e as Error).message;
    run.error = /\b429\b|RESOURCE_EXHAUSTED|quota/i.test(m) ? "Gemini refused the web search. The free plan does not include Google Search, or today's limit is used up." : m.slice(0, 300);
  }
  return update((queue) => {
    const seen = new Set([...catalogQuestions().map((q) => q.hash), ...queue.rejected, ...queue.pending.map((p) => p.id)]);
    for (const raw of found) {
      const q = { ...raw, exam: !raw.exam || raw.exam === "Other" ? exam : raw.exam };
      const id = questionHash(q.text, q.options);
      if (seen.has(id) || !usable(q, exam) || !/^https?:\/\//.test(q.sourceUrl ?? "")) {
        run.dropped++;
        continue;
      }
      seen.add(id);
      queue.pending.push({ id, foundAt: run.at, q });
      run.added++;
    }
    // A failed search is tried again next time.
    if (!run.error) queue.cursor[exam] = (queue.cursor[exam] ?? 0) + 1;
    queue.runs = [run, ...queue.runs].slice(0, 60);
    return run;
  });
}

export const FETCH_EXAMS = BOARDS.filter((b) => TARGETS[b]);

/** Take questions out of the queue. Rejected ones are remembered so they are not found again. */
export function settle(ids: string[], approve: boolean): PendingQuestion[] {
  const wanted = new Set(ids);
  return update((queue) => {
    const out = queue.pending.filter((p) => wanted.has(p.id));
    queue.pending = queue.pending.filter((p) => !wanted.has(p.id));
    if (!approve) queue.rejected.push(...out.map((p) => p.id));
    return out;
  });
}
