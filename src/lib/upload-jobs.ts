import fs from "node:fs";
import path from "node:path";
import { DATA_DIR, writeFileAtomic } from "./data-dir";
import { addQuestions, getDB, mutate, uid } from "./db";
import { activeProvider } from "./ai";
import { closePdf, extractSlice, normalizeExtracted, openPdf, pageTexts, tailAnswerKey, type Hints, type PdfSource } from "./extract";
import { deleteGeminiFile, uploadPdfToGemini, type GeminiFile } from "./llm";
import { safeId } from "./accounts";
import { currentUserId } from "./scope";

/**
 * Big PDFs are read in slices of about 10% of the pages. Each slice is finished and saved before the next
 * one starts, so students can already practise the first questions and a closed tab or restart loses nothing:
 * the job file records which slice is next.
 */
export interface Job {
  id: string;
  userId: string;
  name: string;
  hints: Hints;
  /** Whether AI reading was paid for at the start. */
  useAi: boolean;
  pages: number;
  partSize: number;
  parts: number;
  nextPart: number;
  added: number;
  found: number;
  duplicates: number;
  method: "text" | "vision" | "heuristic";
  warnings: string[];
  key: string;
  /** The PDF uploaded to Gemini for reading pages as images. Created the first time a part needs it. */
  geminiFile?: GeminiFile & { at: number };
  status: "running" | "done";
  createdAt: string;
}

export type JobView = Omit<Job, "userId" | "key" | "hints" | "useAi" | "createdAt">;

const DIR = path.join(DATA_DIR, "uploads");
const jobFile = (id: string) => path.join(DIR, `${safeId(id)}.json`);
export const pdfFile = (id: string) => path.join(DIR, `${safeId(id)}.pdf`);
export const uploadTmp = () => path.join(DIR, `${uid()}.part`);

const g = globalThis as unknown as { __uploadRunning?: Set<string> };
const running = (g.__uploadRunning ??= new Set<string>());

export const view = (j: Job): JobView => ({
  id: j.id,
  name: j.name,
  pages: j.pages,
  partSize: j.partSize,
  parts: j.parts,
  nextPart: j.nextPart,
  added: j.added,
  found: j.found,
  duplicates: j.duplicates,
  method: j.method,
  warnings: j.warnings,
  status: j.status,
});

function read(id: string): Job | null {
  try {
    const j = JSON.parse(fs.readFileSync(jobFile(id), "utf8")) as Job;
    return j.userId === currentUserId() ? j : null;
  } catch {
    return null;
  }
}
const write = (j: Job) => writeFileAtomic(jobFile(j.id), JSON.stringify(j));

/** The PDF's entry in the person's list. When it is deleted, the job must stop instead of saving orphan questions. */
const hasDoc = (id: string) => getDB().documents.some((d) => d.id === id);
const GONE = "This PDF was deleted, so reading stopped.";

export const getJob = (id: string) => read(id);

/** Uploads this person started but did not finish. */
export function pendingJobs(): JobView[] {
  let files: string[] = [];
  try {
    files = fs.readdirSync(DIR).filter((f) => f.endsWith(".json"));
  } catch {
    return [];
  }
  const out: Job[] = [];
  for (const f of files) {
    const j = read(f.slice(0, -5));
    if (j && j.status === "running" && fs.existsSync(pdfFile(j.id)) && hasDoc(j.id)) out.push(j);
  }
  return out.sort((a, b) => a.createdAt.localeCompare(b.createdAt)).map(view);
}

/** Take a finished upload (already on disk at `tmp`), count its pages and set up the slices. */
export async function createJob(tmp: string, name: string, hints: Hints, useAi: boolean): Promise<Job> {
  const id = uid();
  fs.renameSync(tmp, pdfFile(id));
  try {
    const buf = fs.readFileSync(pdfFile(id));
    const pdf = await openPdf(buf);
    const pages = pdf.numPages;
    if (!pages) throw new Error("This PDF has no pages.");
    const partSize = pages <= 40 ? pages : Math.ceil(pages / 10);
    const parts = Math.ceil(pages / partSize);
    const key = tailAnswerKey(await pageTexts(pdf, Math.max(1, pages - partSize + 1), pages));
    await closePdf(pdf);
    const job: Job = { id, userId: currentUserId(), name, hints, useAi, pages, partSize, parts, nextPart: 0, added: 0, found: 0, duplicates: 0, method: "text", warnings: [], key, status: "running", createdAt: new Date().toISOString() };
    mutate((db) => {
      db.documents.push({ id, name, pages, questionCount: 0, method: "text", uploadedAt: job.createdAt });
    });
    write(job);
    return job;
  } catch (e) {
    fs.rmSync(pdfFile(id), { force: true });
    throw e;
  }
}

/** Read the next slice, save its questions, and move on. Safe to call again after a failure: it retries the same slice. */
export async function runNextPart(id: string): Promise<Job> {
  const job = read(id);
  if (!job) throw new Error("This upload was not found. Please add the PDF again.");
  if (job.status === "done") return job;
  if (!hasDoc(id)) {
    cancelJob(id);
    throw new Error(GONE);
  }
  if (running.has(id)) throw new Error("This PDF is already being read.");
  running.add(id);
  try {
    const buf = fs.readFileSync(pdfFile(id));
    const from = job.nextPart * job.partSize + 1;
    const to = Math.min(job.pages, from + job.partSize - 1);
    const textFrom = Math.max(1, from - 1); // one page of overlap so a question cut by the slice edge is still read
    const pdf = await openPdf(buf);
    const pages = await pageTexts(pdf, textFrom, to);
    await closePdf(pdf);

    // Pages whose questions are pictures are read visually. Gemini gets the file once; the link is reused by later parts.
    const visionSource = async (): Promise<PdfSource | null> => {
      if (activeProvider() === "gemini") {
        const stale = !job.geminiFile || Date.now() - job.geminiFile.at > 40 * 3600_000; // Gemini keeps files for 48 hours
        if (stale) {
          job.geminiFile = { ...(await uploadPdfToGemini(pdfFile(id), job.name)), at: Date.now() };
          write(job);
        }
        return { uri: job.geminiFile!.uri };
      }
      return buf.length <= 30 * 1024 * 1024 ? { b64: buf.toString("base64") } : null;
    };
    const slice = await extractSlice({ pages, firstPage: textFrom, hints: job.hints, useAi: job.useAi, key: job.key, visionSource });
    const questions = normalizeExtracted(slice.raw, job.hints, { source: "pdf", docId: job.id, sourceName: job.name, sourceUrl: null });
    // Reading a part takes minutes. If the person deleted the PDF meanwhile, drop this part.
    if (!hasDoc(id)) {
      cancelJob(id);
      throw new Error(GONE);
    }
    const { added, duplicates } = addQuestions(questions);

    job.nextPart += 1;
    job.added += added.length;
    job.found += questions.length;
    job.duplicates += duplicates;
    if (job.nextPart === 1 || slice.method !== "heuristic") job.method = slice.method;
    job.warnings = [...new Set([...job.warnings, ...slice.warnings])].slice(0, 12);
    if (job.nextPart >= job.parts) job.status = "done";
    mutate((db) => {
      const d = db.documents.find((x) => x.id === job.id);
      if (d) {
        d.questionCount += added.length;
        d.method = job.method;
      }
    });
    write(job);
    if (job.status === "done") {
      fs.rmSync(pdfFile(id), { force: true });
      if (job.geminiFile) await deleteGeminiFile(job.geminiFile.name);
    }
    return job;
  } finally {
    running.delete(id);
  }
}

/** Stop reading. Questions already saved stay. */
export function cancelJob(id: string): boolean {
  const job = read(id);
  if (!job) return false;
  fs.rmSync(pdfFile(id), { force: true });
  fs.rmSync(jobFile(id), { force: true });
  if (job.geminiFile) void deleteGeminiFile(job.geminiFile.name);
  return true;
}
