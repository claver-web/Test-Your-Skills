import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { z } from "zod";
import { DATA_DIR } from "./data-dir";
import { generateStructured } from "./llm";
import { hasPaper, paperId, savePaper, type QuestionRow } from "./past-papers";
import { SUBJECTS } from "./taxonomy";

/**
 * Imports question papers that UPSC publishes on its own site (Civil Services Prelims, CDS and NDA), and the official
 * answer keys. Used by scripts/import-official-papers.mjs only. Needs the poppler tools (pdfinfo, pdfseparate, pdfunite).
 */
const run = promisify(execFile);
const LISTS = ["https://upsc.gov.in/exam-documents/question-papers/", "https://upsc.gov.in/examinations/previous-question-papers/archives"];
const KEY_LIST = "https://upsc.gov.in/exam-documents/answer-key/";
/** UPSC takes a key down about two months after posting it, so every key seen is kept. */
const KEY_DIR = path.join(DATA_DIR, "answer-keys");
/** What the AI has read so far, so an import that stops part-way carries on instead of spending its daily limit twice. */
const READ_DIR = path.join(DATA_DIR, "import-cache");
const PAGES = 6;

export interface OfficialPaper {
  id: string;
  board: string;
  examId: string;
  exam: string;
  stage: string;
  paper: string;
  year: number;
  session: string;
  url: string;
  /** Official key saved on this computer, if UPSC has published one. */
  key?: { file: string; url: string };
}
interface Doc {
  title: string;
  url: string;
}
interface Group {
  examName: string;
  year: string;
  documents: Doc[];
}

/** One file at a time with a pause between: it is a public service, not ours to hammer. */
async function download(url: string): Promise<Buffer> {
  const u = new URL(url);
  if (u.protocol !== "https:" || !/^(www\.)?upsc\.gov\.in$/.test(u.hostname)) throw new Error(`Not a UPSC address: ${url}`);
  await new Promise((r) => setTimeout(r, 1500));
  const res = await fetch(url, { signal: AbortSignal.timeout(300_000) });
  if (!res.ok) throw new Error(`UPSC answered ${res.status} for ${u.pathname}`);
  return Buffer.from(await res.arrayBuffer());
}

/** The site is a Next.js app: its lists of documents travel as JSON inside the page's scripts. */
export function readGroups(html: string): Group[] {
  const data = [...html.matchAll(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g)].map((m) => JSON.parse(m[1]) as string).join("");
  const at = data.indexOf('"groups":[');
  if (at < 0) return [];
  let depth = 0;
  let text = false;
  const start = at + 9;
  for (let i = start; i < data.length; i++) {
    const c = data[i];
    if (text) {
      if (c === "\\") i++;
      else if (c === '"') text = false;
    } else if (c === '"') text = true;
    else if (c === "[") depth++;
    else if (c === "]" && --depth === 0) return JSON.parse(data.slice(start, i + 1)) as Group[];
  }
  return [];
}

const roman = (s: string) => /\((I{1,2})\)/.exec(s)?.[1] ?? "";
function identify(examName: string, title: string): Omit<OfficialPaper, "id" | "url" | "key" | "year"> | null {
  const t = title.replace(/\s+/g, " ").trim();
  if (/civil services \(prelim/i.test(examName) && !/main/i.test(examName)) {
    const two = /paper\s*-?\s*II\b/i.test(t);
    return { board: "UPSC", examId: "upsc-cse", exam: "Civil Services", stage: "Prelims", paper: two ? "CSAT" : "GS Paper 1", session: "" };
  }
  if (/national defence academy/i.test(examName)) {
    const paper = /math/i.test(t) ? "Maths" : /general ability|gat/i.test(t) ? "General Ability Test" : "";
    return paper ? { board: "Defence", examId: "nda", exam: "NDA", stage: "Written exam", paper, session: roman(examName) } : null;
  }
  if (/combined defence services/i.test(examName)) {
    const paper = /math/i.test(t) ? "Maths" : /english/i.test(t) ? "English" : /knowledge/i.test(t) ? "General Knowledge" : "";
    return paper ? { board: "Defence", examId: "cds", exam: "CDS", stage: "Written exam", paper, session: roman(examName) } : null;
  }
  return null;
}
const idOf = (p: { examId: string; paper: string; session: string }, year: number) => paperId("upsc.gov.in", p.examId, year, p.session, p.paper);

/** Every paper on the site, best first: ones with an official key, then the newest. Also saves any new keys. */
export async function listOfficial(log: (m: string) => void): Promise<OfficialPaper[]> {
  await fs.mkdir(KEY_DIR, { recursive: true });
  const linksFile = path.join(KEY_DIR, "links.json");
  const links: Record<string, string> = JSON.parse(await fs.readFile(linksFile, "utf8").catch(() => "{}"));
  for (const g of readGroups((await download(KEY_LIST)).toString("utf8")))
    for (const d of g.documents) {
      const p = identify(g.examName, d.title);
      if (!p || !d.url || !/key/i.test(d.title + d.url)) continue;
      const id = idOf(p, Number(g.year));
      if (links[id] === d.url) continue;
      await fs.writeFile(path.join(KEY_DIR, `${id}.pdf`), await download(d.url));
      links[id] = d.url;
      await fs.writeFile(linksFile, JSON.stringify(links, null, 1));
      log(`Saved the official key for ${p.exam} ${g.year} ${p.session} ${p.paper}`);
    }

  const papers = new Map<string, OfficialPaper>();
  for (const list of LISTS)
    for (const g of readGroups((await download(list)).toString("utf8")))
      for (const d of g.documents) {
        const p = identify(g.examName, d.title);
        const year = Number(g.year);
        if (!p || !d.url || !year) continue;
        const id = idOf(p, year);
        if (!papers.has(id)) papers.set(id, { ...p, id, year, url: d.url, ...(links[id] && { key: { file: path.join(KEY_DIR, `${id}.pdf`), url: links[id] } }) });
      }
  return [...papers.values()].sort((a, b) => Number(!!b.key) - Number(!!a.key) || b.year - a.year);
}

const Letter = z.string();
const Page = z.object({
  series: Letter,
  questions: z.array(
    z.object({
      number: z.number(),
      question: z.string(),
      options: z.array(z.string()),
      passage: z.string(),
      needs_figure: z.boolean(),
      answer: Letter,
      explanation: z.string(),
      subject: z.string(),
      topic: z.string(),
      difficulty: z.string(),
    }),
  ),
});
const READ = `You copy multiple-choice questions out of scanned pages of an official Indian exam paper.
Rules:
- Copy every question that is COMPLETE on these pages, in English, exactly as printed. If the paper is in Hindi and English, use only the English. Never invent, fix or shorten anything.
- number: the printed question number.
- question: must make sense by itself. When a direction applies to a group ("choose the word nearest in meaning to the underlined word"), put it first, then the question on a new line. Where a word is underlined, wrap it in double quotes. Keep numbered statements on separate lines. Write maths as plain text, for example x^2, sqrt(3), 3/4.
- options: exactly the four options in order, without their labels. For sentences divided into labelled parts, the options are the parts.
- passage: the full passage, or the shared information for "the next two items", copied exactly, otherwise "". Never add your own working, notes or simplification to the question or passage.
- needs_figure: true if it cannot be answered without a picture, map, graph or figure.
- answer: your own best answer as a letter A, B, C or D. explanation: why, in 1-2 sentences.
- subject: one of ${SUBJECTS.join(", ")}. topic: 1-4 words. difficulty: basic, intermediate or advanced.
- series: the booklet series letter if a cover page shows it in a box, otherwise "".
Skip instructions, rough-work pages and Hindi-only pages.`;
/** Signs that the AI wrote its own working into a question, which could give the answer away. */
const WORKING = /=>|\b(So|Therefore|Hence|Thus),? [\w(]|\bNote:/;
const Key = z.object({ series: Letter, exam_date: z.string(), total: z.number(), answers: z.array(z.object({ number: z.number(), key: z.string() })) });

async function pages(file: string): Promise<number> {
  return Number(/Pages:\s+(\d+)/.exec((await run("pdfinfo", [file])).stdout)?.[1] ?? 0);
}
async function slice(file: string, dir: string, from: number, to: number): Promise<string> {
  const out = path.join(dir, `part-${from}.pdf`);
  await run("pdfseparate", ["-f", String(from), "-l", String(to), file, path.join(dir, `p${from}-%d.pdf`)]);
  const parts = Array.from({ length: to - from + 1 }, (_, i) => path.join(dir, `p${from}-${from + i}.pdf`));
  if (parts.length === 1) await fs.copyFile(parts[0], out);
  else await run("pdfunite", [...parts, out]);
  return (await fs.readFile(out)).toString("base64");
}
class TooSlow extends Error {}

async function ask<T>(schema: z.ZodType<T>, system: string, prompt: string, pdfBase64: string): Promise<T> {
  for (let i = 0; ; i++) {
    let timer: NodeJS.Timeout | undefined;
    const slow = new Promise<never>((_, no) => (timer = setTimeout(() => no(new TooSlow("The AI took too long to answer. The next run carries on from here.")), 4 * 60_000)));
    const { data } = await Promise.race([generateStructured({ schema, system, prompt, pdfBase64, maxTokens: 32000 }), slow]).finally(() => clearTimeout(timer));
    if (data) return data;
    if (i >= 1) throw new Error("The AI could not read these pages.");
  }
}

/** Read once, then reuse. The cache for a paper is cleared when it has been saved. */
async function once<T>(paper: string, step: string, work: () => Promise<T>): Promise<T> {
  const file = path.join(READ_DIR, paper, `${step}.json`);
  const saved = await fs.readFile(file, "utf8").catch(() => "");
  if (saved) return JSON.parse(saved) as T;
  const out = await work();
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(out));
  return out;
}

/**
 * The official key for one booklet series. It is read up to three times, and an answer counts only when two readings
 * agree on it. If any question is still in doubt, the whole key is refused.
 */
async function readKey(paper: string, file: string, series: string, dir: string, log: (m: string) => void) {
  const n = await pages(file);
  // UPSC gives each series its own page, in order. Sending just that page keeps the other series out of the way.
  const at = "ABCD".indexOf(series) + 1;
  const pdf = n === 4 ? await slice(file, dir, at, at) : await slice(file, dir, 1, n);
  const system = `You copy an official answer key from a scan, one entry at a time, with no mistakes. The table is for Series ${series}. It has several pairs of columns (Q. No., Key). Go down the first pair to the bottom, then the next pair, until the last question. key is A, B, C or D exactly as printed, or X if it says the question was dropped. total is the printed total number of questions. exam_date as printed. Do not solve or guess anything.`;
  const reads: z.infer<typeof Key>[] = [];
  for (let i = 1; i <= 3; i++) {
    reads.push(await once(paper, `key-${series}-${i}`, () => ask(Key, system, `Copy every entry of the Series ${series} key. This is careful reading number ${i}.`, pdf)));
    if (reads.length < 2) continue;
    const total = reads.map((r) => r.total).sort((a, b) => a - b)[Math.floor(reads.length / 2)];
    const right = reads.filter((r) => r.series.trim().toUpperCase().endsWith(series));
    const answers = new Map<number, string>();
    for (let q = 1; q <= total; q++) {
      const votes = right.map((r) => r.answers.find((x) => x.number === q)?.key.trim().toUpperCase() ?? "");
      const agreed = votes.find((v, k) => /^[ABCDX]$/.test(v) && votes.indexOf(v) !== k);
      if (agreed) answers.set(q, agreed);
    }
    log(`  official key, Series ${series}: ${answers.size} of ${total} answers agreed after ${i} readings`);
    if (total > 0 && answers.size === total) return { answers, date: reads[0].exam_date.trim(), total };
  }
  // Start again with fresh readings next time.
  for (let i = 1; i <= 3; i++) await fs.rm(path.join(READ_DIR, paper, `key-${series}-${i}.json`), { force: true });
  throw new Error(`The official key for Series ${series} could not be read reliably.`);
}

/** Download, read and save one paper. Nothing is saved unless the whole paper was read. */
export async function importPaper(p: OfficialPaper, log: (m: string) => void) {
  const dir = await fs.mkdtemp(path.join(DATA_DIR, "import-"));
  try {
    const file = path.join(dir, "paper.pdf");
    await fs.writeFile(file, await download(p.url));
    const n = await pages(file);
    if (!n) throw new Error("The PDF could not be opened.");
    const found = new Map<number, z.infer<typeof Page>["questions"][number]>();
    let series = "";
    /** Many hard questions at once can take the AI too long, so a slow batch is split in two and read again. */
    const read = async (from: number, to: number): Promise<z.infer<typeof Page>> => {
      try {
        return await ask(Page, READ, `These are pages ${from} to ${to} of ${n} of ${p.exam} ${p.paper} ${p.year}.`, await slice(file, dir, from, to));
      } catch (e) {
        if (!(e instanceof TooSlow) || to - from < 2) throw e;
        const mid = Math.floor((from + to) / 2);
        log(`  pages ${from}-${to} were slow, reading them in two halves`);
        const a = await once(p.id, `half-${from}-${mid}`, () => read(from, mid));
        const b = await once(p.id, `half-${mid}-${to}`, () => read(mid, to));
        return { series: a.series || b.series, questions: [...a.questions, ...b.questions] };
      }
    };
    // Parts overlap by a page, so a question that runs over a page break is complete in one of them.
    for (let from = 1; from < n || from === 1; from += PAGES - 1) {
      const to = Math.min(n, from + PAGES - 1);
      const part = await once(p.id, `pages-${from}`, () => read(from, to));
      series ||= /^[A-D]$/.exec(part.series.trim().toUpperCase())?.[0] ?? "";
      for (const q of part.questions) {
        const old = found.get(q.number);
        if (q.options.length === 4 && (!old || q.question.length + q.passage.length > old.question.length + old.passage.length)) found.set(q.number, q);
      }
      log(`  pages ${from}-${to} of ${n}: ${found.size} questions so far`);
    }

    let key: Awaited<ReturnType<typeof readKey>> | null = null;
    if (p.key && series) key = await readKey(p.id, p.key.file, series, dir, log);
    const all = [...found.values()].sort((a, b) => a.number - b.number);
    // If the key belonged to another series, the AI would agree with it only about 1 time in 4.
    if (key) {
      const both = all.filter((q) => /^[A-D]$/.test(q.answer) && /^[A-D]$/.test(key!.answers.get(q.number) ?? ""));
      const agree = both.filter((q) => q.answer === key!.answers.get(q.number)).length / Math.max(1, both.length);
      log(`  official key, Series ${series}: the AI agrees with ${Math.round(agree * 100)}% of it`);
      if (agree < 0.5) throw new Error("The official key does not seem to match this paper, so nothing was saved.");
    }
    const rows: QuestionRow[] = all.map((q) => {
      const official = key?.answers.get(q.number);
      const own = /^[A-D]$/.test(q.answer.trim().toUpperCase()) ? q.answer.trim().toUpperCase() : "";
      const answer = official ? (/^[A-D]$/.test(official) ? official : "") : own;
      const usable = !q.needs_figure && !!answer && q.options.every((o) => o.trim()) && new Set(q.options.map((o) => o.trim())).size === 4;
      return {
        paper_id: p.id,
        number: q.number,
        question: [q.passage.trim(), q.question.trim()].filter(Boolean).join("\n\n"),
        option_a: q.options[0].trim(),
        option_b: q.options[1].trim(),
        option_c: q.options[2].trim(),
        option_d: q.options[3].trim(),
        answer: answer as QuestionRow["answer"],
        answer_from: official ? "official" : "ai",
        ai_answer: own,
        // An explanation that argues for a different answer would only mislead.
        explanation: own === answer ? q.explanation.trim() : "",
        // A single-subject paper settles the subject. In the rest, the AI sorts each question.
        subject: p.paper === "Maths" ? "Quantitative Aptitude" : p.paper === "English" ? (q.passage.trim() ? "Comprehension" : "English") : (SUBJECTS as readonly string[]).includes(q.subject) ? q.subject : "Other",
        topic: q.topic.trim() || "General",
        difficulty: ["basic", "intermediate", "advanced"].includes(q.difficulty) ? q.difficulty : "intermediate",
        // Solving it and getting the official answer shows the question was copied correctly. Otherwise a person looks at it.
        status: !usable ? "left_out" : official && own === answer && !WORKING.test(`${q.passage} ${q.question}`) ? "ready" : "check",
      };
    });
    if (rows.length < 20) throw new Error(`Only ${rows.length} questions could be read, so nothing was saved.`);
    savePaper({ id: p.id, board: p.board, exam_id: p.examId, exam: p.exam, stage: p.stage, paper: p.paper, year: p.year, session: p.session, exam_date: key?.date ?? "", series, total: key?.total ?? null, origin: "official", paper_url: p.url, key_url: p.key?.url ?? "" }, rows);
    await fs.rm(path.join(READ_DIR, p.id), { recursive: true, force: true });
    return { read: rows.length, ready: rows.filter((r) => r.status === "ready").length, waiting: rows.filter((r) => r.status === "check").length };
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}
export { hasPaper };
