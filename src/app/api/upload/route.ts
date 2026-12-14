import fs from "node:fs";
import path from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { authed } from "@/lib/user";
import { canUseAi, consumeAi, refundAi } from "@/lib/accounts";
import { friendlyError, hasApiKey } from "@/lib/ai";
import { createJob, uploadTmp, view } from "@/lib/upload-jobs";

export const runtime = "nodejs";
export const maxDuration = 300;
export const dynamic = "force-dynamic";

const MAX_BYTES = 1024 * 1024 * 1024; // 1 GB

/**
 * The PDF arrives as the raw request body and is streamed to disk, so even a very large file never sits in memory.
 * This only saves the file and counts its pages. Reading the questions happens slice by slice in /api/upload/[id]/next.
 */
async function POSTHandler(req: Request) {
  const url = new URL(req.url);
  const name = decodeURIComponent(req.headers.get("x-file-name") || "upload.pdf").replace(/[\\/]/g, "_").slice(0, 200);
  if (!/\.pdf$/i.test(name)) return Response.json({ error: "Only PDF files are supported" }, { status: 400 });
  if (!req.body) return Response.json({ error: "No file provided" }, { status: 400 });
  if (Number(req.headers.get("content-length") || 0) > MAX_BYTES) return Response.json({ error: "PDF is larger than 1 GB" }, { status: 413 });

  const yearRaw = url.searchParams.get("year")?.trim();
  const hints = {
    exam: url.searchParams.get("exam")?.trim() || undefined,
    subject: url.searchParams.get("subject")?.trim() || undefined,
    year: yearRaw && /^\d{4}$/.test(yearRaw) ? Number(yearRaw) : undefined,
  };

  const tmp = uploadTmp();
  fs.mkdirSync(path.dirname(tmp), { recursive: true });
  let size = 0;
  const limit = new Transform({
    transform(chunk, _enc, cb) {
      size += chunk.length;
      cb(size > MAX_BYTES ? new Error("PDF is larger than 1 GB") : null, chunk);
    },
  });
  try {
    await pipeline(Readable.fromWeb(req.body as Parameters<typeof Readable.fromWeb>[0]), limit, fs.createWriteStream(tmp));
    if (!size) throw new Error("The file was empty.");
  } catch (e) {
    fs.rmSync(tmp, { force: true });
    return Response.json({ error: friendlyError(e) }, { status: 400 });
  }

  // Reading with AI costs one AI use for the whole PDF. Without any left, the basic parser still works.
  const useAi = hasApiKey() && canUseAi();
  if (useAi) consumeAi();
  try {
    const job = await createJob(tmp, name, hints, useAi);
    return Response.json({ job: view(job) });
  } catch (e) {
    if (useAi) refundAi();
    fs.rmSync(tmp, { force: true });
    return Response.json({ error: "Could not open this PDF. It may be damaged or password protected." + (e instanceof Error && e.message ? ` (${e.message})` : "") }, { status: 400 });
  }
}

export const POST = authed(POSTHandler);
