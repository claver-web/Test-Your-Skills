"use client";

import { upload } from "@vercel/blob/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { EXAMS, SUBJECTS } from "@/lib/taxonomy";
import { Card, button, cx } from "./ui";

export interface JobInfo {
  id: string;
  name: string;
  pages: number;
  parts: number;
  nextPart: number;
  added: number;
  found: number;
  duplicates: number;
  method: string;
  warnings: string[];
  status: "running" | "done";
}

export interface SheetInfo {
  id: string | null;
  name: string;
  added: number;
  duplicates: number;
  noCategory: number;
  invalid: number;
  rows: number;
  categories: { category: string; count: number }[];
}

const isSheet = (name: string) => /\.(xlsx|csv|txt)$/i.test(name);

/** An example file students and admins can fill in. */
const TEMPLATE = [
  "Category,Question,Option A,Option B,Option C,Option D,Answer,Explanation,Topic",
  'Polity,Who is the head of the Indian state?,Prime Minister,President,Chief Justice,Speaker,B,The President is the constitutional head of state.,Executive',
  'Economy,Which institution issues the Indian rupee?,SBI,Finance Ministry,RBI,NITI Aayog,C,The RBI issues currency notes (the Finance Ministry mints coins).,Banking',
].join("\n");

const field = "w-full rounded-md border-2 border-line bg-surface px-3 py-2 text-base outline-none focus:border-brand";

export function UploadForm({ hasKey, pending = [], userId }: { hasKey: boolean; pending?: JobInfo[]; userId: string }) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [drag, setDrag] = useState(false);
  const [exam, setExam] = useState("");
  const [subject, setSubject] = useState("");
  const [year, setYear] = useState("");
  const [busy, setBusy] = useState(false);
  const [job, setJob] = useState<JobInfo | null>(null);
  const [stage, setStage] = useState("");
  const [error, setError] = useState("");
  const [finished, setFinished] = useState<JobInfo | null>(null);
  const [category, setCategory] = useState("");
  const [sheetDone, setSheetDone] = useState<SheetInfo | null>(null);
  const input = useRef<HTMLInputElement>(null);

  function pick(f: File | undefined | null) {
    setError("");
    setFinished(null);
    setSheetDone(null);
    if (!f) return;
    if (/\.xls$/i.test(f.name)) return setError("Older .xls files are not supported. In Excel, choose Save As and pick .xlsx or .csv.");
    if (!/\.pdf$/i.test(f.name) && !isSheet(f.name)) return setError("Please choose a PDF, Excel (.xlsx) or CSV file.");
    if (isSheet(f.name) && f.size > 15 * 1024 * 1024) return setError("That file is larger than 15 MB. Please split it.");
    if (f.size > 100 * 1024 * 1024) return setError("That PDF is larger than 100 MB. Please split it into parts.");
    setFile(f);
  }

  /** Read the PDF one slice (about 10%) at a time. Each slice is saved before the next one begins. */
  async function readSlices(start: JobInfo) {
    let cur = start;
    setJob(cur);
    while (cur.status === "running") {
      setStage(`Reading part ${cur.nextPart + 1} of ${cur.parts}`);
      const res = await fetch(`/api/upload/${cur.id}/next`, { method: "POST" });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "Reading stopped. You can continue from this page.");
      cur = j.job as JobInfo;
      setJob(cur);
      router.refresh();
    }
    setFinished(cur);
    setJob(null);
  }

  async function run(begin: () => Promise<JobInfo>) {
    setBusy(true);
    setError("");
    setFinished(null);
    try {
      await readSlices(await begin());
      setFile(null);
    } catch (e) {
      setError((e as Error).message);
      router.refresh();
    } finally {
      setBusy(false);
      setStage("");
    }
  }

  async function submitSheet(f: File) {
    setBusy(true);
    setError("");
    setSheetDone(null);
    setStage("Reading your file");
    try {
      const res = await fetch(`/api/upload-sheet?category=${encodeURIComponent(category.trim())}`, {
        method: "POST",
        headers: { "x-file-name": encodeURIComponent(f.name), "content-type": "application/octet-stream" },
        body: f,
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "Upload failed");
      setSheetDone(j as SheetInfo);
      setFile(null);
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      setStage("");
    }
  }

  function submit() {
    if (!file) return;
    if (isSheet(file.name)) return void submitSheet(file);
    run(async () => {
      setStage("Sending your PDF");
      const name = file.name.replace(/[\\/]/g, "_").slice(0, 200);
      const pathname = `${userId}/${crypto.randomUUID()}-${name}`;
      const blob = await upload(pathname, file, {
        access: "private",
        contentType: "application/pdf",
        multipart: true,
        handleUploadUrl: "/api/upload",
        clientPayload: JSON.stringify({
          name,
          exam: exam || undefined,
          subject: subject || undefined,
          year: year && /^\d{4}$/.test(year) ? Number(year) : undefined,
        }),
        onUploadProgress: ({ percentage }) => setStage(`Uploading PDF (${Math.floor(percentage)}%)`),
      });
      setStage("Preparing your PDF");
      const res = await fetch("/api/upload/complete", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ pathname: blob.pathname }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "Upload failed");
      return j.job as JobInfo;
    });
  }

  async function discard(id: string) {
    await fetch(`/api/upload/${id}`, { method: "DELETE" });
    router.refresh();
  }

  const pct = job ? Math.round((job.nextPart / Math.max(1, job.parts)) * 100) : 0;

  return (
    <div className="space-y-5">
      {!hasKey && (
        <div className="rounded-2xl border border-warn/40 bg-warn-soft p-4 text-sm">
          <strong>AI is not configured.</strong> Without an AI key (<code>GEMINI_API_KEY</code> or <code>ANTHROPIC_API_KEY</code>) only the basic pattern parser runs (needs numbered questions with (a)–(d) options and answers). It will not classify topics or read scanned PDFs. See the README to enable full AI extraction.
        </div>
      )}

      {!busy &&
        pending.map((p) => (
          <Card key={p.id} className="border-warn/40">
            <h2 className="text-lg font-bold">Finish reading {p.name}</h2>
            <p className="mt-1 text-sm text-muted">
              {p.nextPart} of {p.parts} parts are done, with {p.added} questions saved so far.
            </p>
            <div className="mt-3 flex gap-2">
              <button className={button("primary")} onClick={() => run(async () => p)}>
                Continue
              </button>
              <button className={button("ghost")} onClick={() => confirm("Stop reading this PDF? The questions already saved will stay.") && discard(p.id)}>
                Stop
              </button>
            </div>
          </Card>
        ))}

      <Card>
        <div
          onDragOver={(e) => (e.preventDefault(), setDrag(true))}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            pick(e.dataTransfer.files[0]);
          }}
          onClick={() => !busy && input.current?.click()}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
          role="button"
          tabIndex={0}
          aria-label="Choose a PDF, Excel or CSV file to upload"
          className={cx("cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition", drag ? "border-brand bg-brand-soft" : "border-line hover:bg-surface-2")}
        >
          <input ref={input} type="file" accept="application/pdf,.pdf,.xlsx,.csv,.txt" hidden onChange={(e) => pick(e.target.files?.[0])} />
          <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-xl bg-brand-soft text-brand">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 16V4m0 0l-4 4m4-4l4 4M4 20h16" />
            </svg>
          </div>
          {file ? (
            <p className="font-medium">
              {file.name} <span className="text-sm font-normal text-muted">({(file.size / 1024 / 1024).toFixed(1)} MB)</span>
            </p>
          ) : (
            <>
              <p className="text-lg font-bold">Drop a PDF, Excel or CSV file here, or tap to choose one</p>
              <p className="mt-1 text-sm text-muted">Question papers, mock tests or MCQ books (PDF up to 100 MB), or a spreadsheet of questions</p>
            </>
          )}
        </div>

        {file && isSheet(file.name) && (
          <div className="mt-5 rounded-xl bg-surface-2 p-4">
            <label className="block text-sm">
              <span className="mb-1 block font-semibold">Category name</span>
              <input className={field} maxLength={60} placeholder="e.g. Polity" value={category} onChange={(e) => setCategory(e.target.value)} disabled={busy} list="known-categories" />
              <datalist id="known-categories">
                {SUBJECTS.map((x) => (
                  <option key={x} value={x} />
                ))}
              </datalist>
            </label>
            <p className="mt-2 text-xs text-muted">
              Every question needs a category. If your file has a <strong>Category</strong> column, that is used for each row, and this name fills in rows where it is empty. Rows with no category at all are not saved.
            </p>
            <p className="mt-2 text-xs text-muted">
              Columns: Category, Question, Option A, Option B, Option C, Option D, Answer (A–D, 1–4 or the option text). Optional: Explanation, Topic, Difficulty, Exam, Year.{" "}
              <a className="font-semibold underline" download="question-template.csv" href={`data:text/csv;charset=utf-8,${encodeURIComponent(TEMPLATE)}`}>
                Download an example file
              </a>
            </p>
          </div>
        )}

        <details className="mt-5" hidden={!!file && isSheet(file.name)}>
          <summary className="cursor-pointer text-sm font-semibold text-muted hover:text-ink">Help the AI with details (optional)</summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <label className="text-sm">
              <span className="mb-1 block text-muted">Exam</span>
              <select className={field} value={exam} onChange={(e) => setExam(e.target.value)} disabled={busy}>
                <option value="">Detect automatically</option>
                {EXAMS.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              <span className="mb-1 block text-muted">Subject</span>
              <select className={field} value={subject} onChange={(e) => setSubject(e.target.value)} disabled={busy}>
                <option value="">Detect automatically</option>
                {SUBJECTS.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              <span className="mb-1 block text-muted">Year of paper</span>
              <input className={field} inputMode="numeric" maxLength={4} placeholder="e.g. 2022" value={year} onChange={(e) => setYear(e.target.value.replace(/\D/g, ""))} disabled={busy} />
            </label>
          </div>
        </details>

        <div className="mt-5 flex items-center gap-3">
          <button className={button("primary")} disabled={!file || busy} onClick={submit}>
            {busy ? (file && isSheet(file.name) ? "Adding questions…" : "Reading your PDF…") : "Add questions"}
          </button>
          {file && !busy && (
            <button className={button("ghost")} onClick={() => setFile(null)}>
              Remove
            </button>
          )}
        </div>

        {busy && (
          <div className="mt-5" aria-live="polite">
            <div className="mb-1 flex justify-between text-sm text-muted">
              <span>{stage || "Working…"}</span>
              <span>{job ? `${job.added} questions saved` : ""}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-surface-2">
              <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${Math.max(pct, 4)}%` }} />
            </div>
            <p className="mt-2 text-xs text-muted">
              {job && job.parts > 1
                ? `This PDF is read in ${job.parts} parts. Each part is saved when it finishes, so you can already practise the first questions. If you close this page, come back here and press Continue.`
                : "This can take a few minutes. Keep this tab open."}
            </p>
          </div>
        )}

        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-bad-soft px-3 py-2 text-sm text-bad">
            {error}
          </p>
        )}
      </Card>

      {sheetDone && (
        <Card className={sheetDone.added > 0 ? "border-good/40" : "border-warn/40"}>
          <h2 className="text-lg font-bold">{sheetDone.added > 0 ? `Added ${sheetDone.added} questions to your bank` : "No new questions were added"}</h2>
          <p className="mt-1 text-sm text-muted">
            {sheetDone.rows} rows read from {sheetDone.name}
            {sheetDone.duplicates ? `, ${sheetDone.duplicates} already in your bank` : ""}.
          </p>
          {sheetDone.categories.length > 0 && (
            <p className="mt-2 text-sm">
              {sheetDone.categories.map((c) => `${c.category}: ${c.count}`).join(" · ")}
            </p>
          )}
          {sheetDone.noCategory > 0 && (
            <p className="mt-2 rounded-lg bg-warn-soft px-3 py-2 text-sm text-warn">
              {sheetDone.noCategory} {sheetDone.noCategory === 1 ? "row was" : "rows were"} not saved because {sheetDone.noCategory === 1 ? "it has" : "they have"} no category name.
            </p>
          )}
          {sheetDone.invalid > 0 && (
            <p className="mt-2 rounded-lg bg-warn-soft px-3 py-2 text-sm text-warn">
              {sheetDone.invalid} {sheetDone.invalid === 1 ? "row was" : "rows were"} not saved because the question, options or answer {sheetDone.invalid === 1 ? "is" : "are"} missing or the answer matches no option.
            </p>
          )}
          {sheetDone.id && (
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href={`/practice?docId=${sheetDone.id}`} className={button("primary")}>
                Start practising
              </Link>
              <Link href={`/library?docId=${sheetDone.id}`} className={button("secondary")}>
                See the questions
              </Link>
            </div>
          )}
        </Card>
      )}

      {finished && (
        <Card className="border-good/40">
          <h2 className="text-lg font-bold">{finished.added > 0 ? `Added ${finished.added} questions to your bank` : "No new questions were added"}</h2>
          <p className="mt-1 text-sm text-muted">
            Found {finished.found} in {finished.pages} pages{finished.duplicates ? `, ${finished.duplicates} duplicates skipped` : ""}.
          </p>
          {finished.warnings.map((w) => (
            <p key={w} className="mt-2 rounded-lg bg-warn-soft px-3 py-2 text-sm text-warn">
              {w}
            </p>
          ))}
          {finished.found === 0 && <p className="mt-3 text-sm">No multiple-choice questions were found. Check that the PDF has MCQs with options.</p>}
          {finished.added > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href={`/practice?docId=${finished.id}`} className={button("primary")}>
                Start practising
              </Link>
              <Link href={`/library?docId=${finished.id}`} className={button("secondary")}>
                See the questions
              </Link>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
