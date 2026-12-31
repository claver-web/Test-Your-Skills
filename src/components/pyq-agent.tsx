"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { readNdjson } from "@/lib/ndjson";
import { SUBJECTS } from "@/lib/taxonomy";
import { QuestionText } from "./question-text";
import { Badge, Card, button, cx } from "./ui";

interface WebQ {
  text: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  subject: string;
  topic: string;
  difficulty: string;
  exam: string | null;
  year: number | null;
  source: "web";
  docId: null;
  sourceName: string;
  sourceUrl: string | null;
  answerFromSource: boolean;
}
interface Source {
  title: string;
  url: string;
}

const field = "w-full rounded-md border-2 border-line bg-surface px-3 py-2 text-base outline-none focus:border-brand";
const EXAMPLES = ["SSC CGL", "UPSC Prelims", "IBPS PO", "RRB NTPC", "SBI Clerk", "SSC CHSL"];
const L = (i: number) => String.fromCharCode(65 + i);

export function PyqAgent({ hasKey }: { hasKey: boolean }) {
  const router = useRouter();
  const [exam, setExam] = useState("");
  const [year, setYear] = useState("");
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [count, setCount] = useState(10);
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [results, setResults] = useState<WebQ[] | null>(null);
  const [sources, setSources] = useState<Source[]>([]);
  const [notes, setNotes] = useState("");
  const [chosen, setChosen] = useState<Set<number>>(new Set());
  const [saved, setSaved] = useState<{ added: number; duplicates: number; visible?: boolean } | null>(null);
  const [open, setOpen] = useState<number | null>(null);

  async function run() {
    if (exam.trim().length < 2) return setError("Enter an exam, e.g. SSC CGL.");
    setBusy(true);
    setError("");
    setResults(null);
    setSaved(null);
    setLog([]);
    setSources([]);
    setNotes("");
    try {
      const res = await fetch("/api/agent/pyq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exam: exam.trim(),
          count,
          ...(year && { year: Number(year) }),
          ...(subject && { subject }),
          ...(topic.trim() && { topic: topic.trim() }),
        }),
      });
      if (!res.ok && !res.headers.get("content-type")?.includes("ndjson")) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || "Request failed");
      }
      let failed = "";
      await readNdjson(res, (e) => {
        if (e.type === "status") setLog((l) => [...l.slice(-6), e.message]);
        else if (e.type === "result") {
          setResults(e.questions);
          setSources(e.sources);
          setNotes(e.notes);
          setChosen(new Set(e.questions.map((_: unknown, i: number) => i)));
        } else if (e.type === "error") failed = e.message;
      });
      if (failed) throw new Error(failed);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function importSelected() {
    if (!results) return;
    const picked = results.filter((_, i) => chosen.has(i));
    const res = await fetch("/api/agent/import", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ questions: picked }) });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) return setError(j.error || "Could not save");
    setSaved(j);
    router.refresh();
  }

  return (
    <Card>
      <div className="mb-1 flex items-center gap-2">
        <h2 className="text-lg font-semibold">Find previous-year questions on the web</h2>
        <Badge tone="brand">AI agent</Badge>
      </div>
      <p className="text-sm text-muted">
        The agent searches the web, reads the pages, and returns only questions it actually saw, with the exam, year and source link. Review them, then add the good ones to your bank. Web answers can contain errors: always verify before relying on them.
      </p>

      {!hasKey && <p className="mt-3 rounded-lg bg-warn-soft px-3 py-2 text-sm text-warn">Set GEMINI_API_KEY or ANTHROPIC_API_KEY to use the web agent.</p>}

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-sm lg:col-span-2">
          <span className="mb-1 block text-muted">Exam / paper</span>
          <input className={field} placeholder="e.g. SSC CGL Tier 1" value={exam} onChange={(e) => setExam(e.target.value)} disabled={busy} list="exam-examples" />
          <datalist id="exam-examples">
            {EXAMPLES.map((x) => (
              <option key={x} value={x} />
            ))}
          </datalist>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted">Year (optional)</span>
          <input className={field} inputMode="numeric" maxLength={4} placeholder="2023" value={year} onChange={(e) => setYear(e.target.value.replace(/\D/g, ""))} disabled={busy} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted">How many</span>
          <input className={field} type="number" min={1} max={25} value={count} onChange={(e) => setCount(Math.max(1, Math.min(25, Number(e.target.value) || 1)))} disabled={busy} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted">Subject (optional)</span>
          <select className={field} value={subject} onChange={(e) => setSubject(e.target.value)} disabled={busy}>
            <option value="">Any</option>
            {SUBJECTS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="text-sm lg:col-span-2">
          <span className="mb-1 block text-muted">Topic (optional)</span>
          <input className={field} placeholder="e.g. Fundamental Rights, Percentage" value={topic} onChange={(e) => setTopic(e.target.value)} disabled={busy} />
        </label>
        <div className="flex items-end">
          <button className={button("primary", "w-full")} onClick={run} disabled={busy || !hasKey}>
            {busy ? "Researching…" : "Find questions"}
          </button>
        </div>
      </div>

      {busy && (
        <div className="mt-4 rounded-xl bg-surface-2 p-4 text-sm" aria-live="polite">
          <div className="mb-2 flex items-center gap-2 font-medium">
            <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-fill" /> Agent working (this can take 1–3 minutes)
          </div>
          <ul className="space-y-0.5 text-muted">
            {log.map((l, i) => (
              <li key={i} className={cx(i === log.length - 1 && "text-ink")}>
                {l}
              </li>
            ))}
          </ul>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-bad-soft px-3 py-2 text-sm text-bad">
          {error}
        </p>
      )}

      {results && (
        <div className="mt-6">
          {notes && <p className="mb-3 rounded-lg bg-surface-2 px-3 py-2 text-sm text-muted">{notes}</p>}
          {results.length === 0 ? (
            <p className="text-sm">No verifiable questions were found. Try a different year, or a broader exam name.</p>
          ) : (
            <>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold">
                  {results.length} questions found · {chosen.size} selected
                </h3>
                <div className="flex gap-2">
                  <button className={button("ghost", "px-3 py-1.5")} onClick={() => setChosen(chosen.size === results.length ? new Set() : new Set(results.map((_, i) => i)))}>
                    {chosen.size === results.length ? "Deselect all" : "Select all"}
                  </button>
                  <button className={button("primary", "px-3 py-1.5")} disabled={!chosen.size || !!saved} onClick={importSelected}>
                    Add to my bank
                  </button>
                </div>
              </div>
              {saved && (
                <p className="mb-3 rounded-lg bg-good-soft px-3 py-2 text-sm text-good">
                  Added {saved.added} questions{saved.duplicates ? ` (${saved.duplicates} were already in your bank)` : ""}.{" "}
                  {saved.visible ? (
                    <a className="underline" href="/library?source=web">
                      View them
                    </a>
                  ) : (
                    <span>They are hidden from students until you switch on Agent questions (toggle at the top of this page).</span>
                  )}
                </p>
              )}
              <ul className="space-y-2">
                {results.map((q, i) => (
                  <li key={i} className="rounded-xl border border-line p-3">
                    <div className="flex items-start gap-3">
                      <input type="checkbox" className="mt-1 accent-[var(--fill)]" checked={chosen.has(i)} onChange={() => setChosen((c) => (c.has(i) ? new Set([...c].filter((x) => x !== i)) : new Set(c).add(i)))} aria-label={`Select question ${i + 1}`} />
                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex flex-wrap gap-1.5">
                          {(q.exam || q.year) && <Badge tone="warn">{[q.exam, q.year].filter(Boolean).join(" ")}</Badge>}
                          <Badge tone="brand">{q.subject}</Badge>
                          <Badge>{q.topic}</Badge>
                          <span className="text-xs text-muted">{q.sourceName}</span>
                        </div>
                        <p className="whitespace-pre-line text-sm font-medium"><QuestionText text={q.text} /></p>
                        <button className="mt-1 text-xs text-brand underline" onClick={() => setOpen(open === i ? null : i)}>
                          {open === i ? "Hide details" : "Show options & answer"}
                        </button>
                        {open === i && (
                          <div className="mt-2 text-sm">
                            <ul className="space-y-0.5">
                              {q.options.map((o, k) => (
                                <li key={k} className={cx(k === q.answerIndex && "font-semibold text-good")}>
                                  {L(k)}. {o}
                                </li>
                              ))}
                            </ul>
                            {q.explanation && <p className="mt-2 text-muted">{q.explanation}</p>}
                            {q.sourceUrl && (
                              <a className="mt-1 inline-block text-xs text-brand underline" href={q.sourceUrl} target="_blank" rel="noopener noreferrer">
                                Open source page ↗
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
          {sources.length > 0 && (
            <details className="mt-4 text-sm">
              <summary className="cursor-pointer font-medium text-muted">Pages the agent searched ({sources.length})</summary>
              <ul className="mt-2 space-y-1">
                {sources.map((s) => (
                  <li key={s.url} className="truncate">
                    <a className="text-brand underline" href={s.url} target="_blank" rel="noopener noreferrer">
                      {s.title}
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      )}
    </Card>
  );
}
