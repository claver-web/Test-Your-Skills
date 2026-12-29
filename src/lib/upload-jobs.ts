import { Prisma } from "@prisma/client";
import { del, get, head } from "@vercel/blob";
import { addQuestions, getDB, mutate, uid } from "./db";
import { activeProvider } from "./ai";
import { closePdf, extractSlice, normalizeExtracted, openPrivatePdf, pageTexts, tailAnswerKey, type Hints, type PdfSource } from "./extract";
import { deleteGeminiFile, uploadPdfToGemini, type GeminiFile } from "./llm";
import { currentUserId } from "./scope";
import { requireDatabase } from "./data-dir";
import { getAccount, isPro } from "./accounts";
import { DAY, hit } from "./limits";

export interface Job {
  id: string;
  userId: string;
  name: string;
  hints: Hints;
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
  blobPath: string;
  geminiFile?: GeminiFile & { at: number };
  status: "running" | "done";
  createdAt: string;
}

export type JobView = Omit<Job, "userId" | "key" | "hints" | "useAi" | "createdAt" | "blobPath" | "geminiFile">;

const g = globalThis as unknown as { __uploadRunning?: Set<string> };
const running = (g.__uploadRunning ??= new Set<string>());

export const MAX_PDF_BYTES = 100 * 1024 * 1024;
const MAX_RUNNING = 3;
const UPLOADS_PER_DAY = 20;
/** AI reading costs money for every page, so longer books use the basic parser. */
const MAX_AI_PAGES = { free: 100, pro: 1000 };

/** Delete PDFs that were sent but never finished, so they do not fill the storage. */
async function removeAbandoned(): Promise<void> {
  const { blobUpload, uploadJob } = requireDatabase();
  const [sent, jobs] = await Promise.all([
    blobUpload.findMany({ where: { createdAt: { lt: new Date(Date.now() - DAY) } }, take: 20 }),
    uploadJob.findMany({ where: { status: "running", updatedAt: { lt: new Date(Date.now() - 7 * DAY) } }, select: { id: true, blobPath: true }, take: 20 }),
  ]);
  const paths = [...sent.map((x) => x.pathname), ...jobs.map((x) => x.blobPath)].filter(Boolean);
  if (paths.length) await del(paths);
  await blobUpload.deleteMany({ where: { pathname: { in: sent.map((x) => x.pathname) } } });
  await uploadJob.deleteMany({ where: { id: { in: jobs.map((x) => x.id) } } });
}

/** Why this account may not send another PDF now, or null when it may. */
export async function uploadRefusal(): Promise<string | null> {
  const userId = currentUserId();
  await removeAbandoned().catch((e) => console.error("Could not remove abandoned uploads", e));
  if ((await requireDatabase().uploadJob.count({ where: { userId, status: "running" } })) >= MAX_RUNNING) return `You already have ${MAX_RUNNING} PDFs being read. Finish or cancel one first.`;
  return (await hit(`upload:${userId}`, UPLOADS_PER_DAY, DAY)) ? null : `You can add ${UPLOADS_PER_DAY} PDFs a day. Please continue tomorrow.`;
}

function assertBlobConfigured() {
  if (!process.env.BLOB_STORE_ID && !process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error("Connect a private Vercel Blob store and configure BLOB_STORE_ID (or BLOB_READ_WRITE_TOKEN).");
  }
}

async function smallPdfBytes(pathname: string): Promise<Buffer | null> {
  assertBlobConfigured();
  const metadata = await head(pathname);
  if (!metadata || !Number.isSafeInteger(metadata.size) || metadata.size <= 0) throw new Error("The private PDF could not be found in Blob storage.");
  if (metadata.size > 30 * 1024 * 1024) return null;
  const result = await get(pathname, { access: "private" });
  if (!result || result.statusCode !== 200) throw new Error("The private PDF could not be found in Blob storage.");
  const size = result.blob.size;
  if (!Number.isSafeInteger(size) || size <= 0 || size > 30 * 1024 * 1024) throw new Error("The stored PDF size was invalid.");
  const buffer = Buffer.allocUnsafe(size);
  const reader = result.stream.getReader();
  let offset = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (offset + value.byteLength > size) throw new Error("The stored PDF size did not match its metadata.");
      buffer.set(value, offset);
      offset += value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }
  if (offset !== size) throw new Error("The stored PDF was incomplete.");
  return buffer;
}

function fromRow(row: Awaited<ReturnType<ReturnType<typeof requireDatabase>["uploadJob"]["findUnique"]>>): Job | null {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.userId,
    name: row.name,
    hints: row.hints as Hints,
    useAi: row.useAi,
    pages: row.pages,
    partSize: row.partSize,
    parts: row.parts,
    nextPart: row.nextPart,
    added: row.added,
    found: row.found,
    duplicates: row.duplicates,
    method: row.method as Job["method"],
    warnings: row.warnings as string[],
    key: row.answerKey,
    blobPath: row.blobPath,
    geminiFile: row.geminiFile as unknown as (GeminiFile & { at: number }) | undefined,
    status: row.status as Job["status"],
    createdAt: row.createdAt.toISOString(),
  };
}

async function read(id: string): Promise<Job | null> {
  const row = await requireDatabase().uploadJob.findUnique({ where: { id } });
  const job = fromRow(row);
  return job?.userId === currentUserId() ? job : null;
}

async function write(job: Job): Promise<void> {
  await requireDatabase().uploadJob.update({
    where: { id: job.id },
    data: {
      name: job.name,
      hints: JSON.parse(JSON.stringify(job.hints)) as Prisma.InputJsonValue,
      useAi: job.useAi,
      pages: job.pages,
      partSize: job.partSize,
      parts: job.parts,
      nextPart: job.nextPart,
      added: job.added,
      found: job.found,
      duplicates: job.duplicates,
      method: job.method,
      warnings: job.warnings,
      answerKey: job.key,
      geminiFile: job.geminiFile
        ? (JSON.parse(JSON.stringify(job.geminiFile)) as Prisma.InputJsonValue)
        : Prisma.DbNull,
      blobPath: job.blobPath,
      status: job.status,
    },
  });
}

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

const hasDoc = (id: string) => getDB().documents.some((d) => d.id === id);
const GONE = "This PDF was deleted, so reading stopped.";

export const getJob = (id: string) => read(id);

export async function pendingJobs(): Promise<JobView[]> {
  const rows = await requireDatabase().uploadJob.findMany({
    where: { userId: currentUserId(), status: "running" },
    orderBy: { createdAt: "asc" },
  });
  return rows
    .map((row) => fromRow(row)!)
    .filter((job) => hasDoc(job.id))
    .map(view);
}

/** Register an uploaded private Blob and count its pages without writing it to a local filesystem. */
export async function createJob(blobPath: string, name: string, hints: Hints, wantAi: boolean): Promise<Job> {
  const id = uid();
  try {
    const { pdf } = await openPrivatePdf(blobPath, name);
    let pages: number;
    let partSize: number;
    let parts: number;
    let key: string;
    try {
      pages = pdf.numPages;
      if (!pages) throw new Error("This PDF has no pages.");
      partSize = pages <= 40 ? pages : Math.ceil(pages / 10);
      parts = Math.ceil(pages / partSize);
      key = tailAnswerKey(await pageTexts(pdf, Math.max(1, pages - partSize + 1), pages));
    } finally {
      await closePdf(pdf);
    }
    const account = await getAccount(currentUserId());
    const useAi = wantAi && !!account && pages <= MAX_AI_PAGES[isPro(account) ? "pro" : "free"];
    const warnings = wantAi && !useAi ? [`This PDF has ${pages} pages, too many for AI reading on your plan, so the basic reader is used. Split it to use AI.`] : [];
    const job: Job = {
      id, userId: currentUserId(), name, hints, useAi, pages, partSize, parts,
      nextPart: 0, added: 0, found: 0, duplicates: 0, method: "text", warnings,
      key, blobPath, status: "running", createdAt: new Date().toISOString(),
    };
    await requireDatabase().uploadJob.create({
      data: {
        id, userId: job.userId, name, hints: JSON.parse(JSON.stringify(hints)), useAi, pages, partSize, parts,
        nextPart: 0, added: 0, found: 0, duplicates: 0, method: "text", warnings,
        answerKey: key, blobPath, status: "running",
      },
    });
    mutate((db) => {
      db.documents.push({ id, name, pages, questionCount: 0, method: "text", uploadedAt: job.createdAt, blobPath });
    });
    return job;
  } catch (e) {
    await del(blobPath).catch(() => undefined);
    throw e;
  }
}

/** Read the next slice, save its questions, and move on. Safe to retry the same slice after a failure. */
export async function runNextPart(id: string): Promise<Job> {
  const job = await read(id);
  if (!job) throw new Error("This upload was not found. Please add the PDF again.");
  if (job.status === "done") {
    await cleanupSource(job);
    return job;
  }
  if (!hasDoc(id)) {
    await cancelJob(id);
    throw new Error(GONE);
  }
  if (running.has(id)) throw new Error("This PDF is already being read.");
  running.add(id);
  try {
    const from = job.nextPart * job.partSize + 1;
    const to = Math.min(job.pages, from + job.partSize - 1);
    const textFrom = Math.max(1, from - 1);
    const { pdf } = await openPrivatePdf(job.blobPath, job.name);
    let pages: string[];
    try {
      pages = await pageTexts(pdf, textFrom, to);
    } finally {
      await closePdf(pdf);
    }

    const visionSource = async (): Promise<PdfSource | null> => {
      if (activeProvider() === "gemini") {
        const stale = !job.geminiFile || Date.now() - job.geminiFile.at > 40 * 3600_000;
        if (stale) {
          const bytes = await smallPdfBytes(job.blobPath);
          if (!bytes) return null;
          job.geminiFile = { ...(await uploadPdfToGemini(bytes, job.name)), at: Date.now() };
          await write(job);
        }
        return { uri: job.geminiFile!.uri };
      }
      const bytes = await smallPdfBytes(job.blobPath);
      return bytes ? { b64: bytes.toString("base64") } : null;
    };
    const slice = await extractSlice({ pages, firstPage: textFrom, hints: job.hints, useAi: job.useAi, key: job.key, visionSource });
    const questions = normalizeExtracted(slice.raw, job.hints, { source: "pdf", docId: job.id, sourceName: job.name, sourceUrl: null });
    if (!hasDoc(id)) {
      await cancelJob(id);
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
    await write(job);
    if (job.status === "done") await cleanupSource(job);
    return job;
  } finally {
    running.delete(id);
  }
}

async function cleanupSource(job: Job): Promise<void> {
  if (job.blobPath) {
    await del(job.blobPath);
    job.blobPath = "";
    await write(job);
  }
  mutate((db) => {
    const document = db.documents.find((d) => d.id === job.id);
    if (document) delete document.blobPath;
  });
  if (job.geminiFile) {
    await deleteGeminiFile(job.geminiFile.name);
    job.geminiFile = undefined;
    await write(job);
  }
}

/** Stop reading and remove the private source PDF. Questions already saved stay. */
export async function cancelJob(id: string): Promise<boolean> {
  const job = await read(id);
  if (!job) return false;
  if (job.blobPath) await del(job.blobPath);
  await requireDatabase().uploadJob.delete({ where: { id } });
  mutate((db) => {
    const document = db.documents.find((d) => d.id === id);
    if (document) delete document.blobPath;
  });
  if (job.geminiFile) void deleteGeminiFile(job.geminiFile.name);
  return true;
}
