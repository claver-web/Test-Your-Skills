"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Facets } from "@/lib/db";
import { Card, button, cx } from "./ui";

const field = "w-full rounded-md border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-brand";
type Pool = "all" | "unattempted" | "wrong" | "weak";

export function PracticeSetup({
  facets,
  initial,
  wrongCount,
  weakTopics,
}: {
  facets: Facets;
  initial: Record<string, string | undefined>;
  wrongCount: number;
  weakTopics: number;
}) {
  const router = useRouter();
  const [f, setF] = useState({
    exam: initial.exam ?? "",
    subject: initial.subject ?? "",
    topic: initial.topic ?? "",
    difficulty: initial.difficulty ?? "",
    year: initial.year ?? "",
    docId: initial.docId ?? "",
    bookmarked: initial.bookmarked === "1",
  });
  const [mode, setMode] = useState<"practice" | "test">("practice");
  const [pool, setPool] = useState<Pool>("all");
  const [count, setCount] = useState(10);
  const [duration, setDuration] = useState(0); // 0 = auto
  const [neg, setNeg] = useState(0.25);
  const [available, setAvailable] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const set = (k: keyof typeof f, v: string | boolean) => setF((cur) => ({ ...cur, [k]: v, ...(k === "subject" ? { topic: "" } : {}) }));
  const topics = facets.topics.filter((t) => !f.subject || t.subject === f.subject);

  // Live count of matching questions, so Start is disabled when nothing matches.
  useEffect(() => {
    const sp = new URLSearchParams({ pageSize: "1" });
    for (const [k, v] of Object.entries(f)) if (v) sp.set(k, v === true ? "1" : String(v));
    const ac = new AbortController();
    fetch(`/api/questions?${sp}`, { signal: ac.signal })
      .then((r) => r.json())
      .then((j) => setAvailable(j.total))
      .catch(() => {});
    return () => ac.abort();
  }, [f]);

  const current = {
    ...(f.exam && { exam: f.exam }),
    ...(f.subject && { subject: f.subject }),
    ...(f.topic && { topic: f.topic }),
    ...(f.difficulty && { difficulty: f.difficulty }),
    ...(f.year && { year: Number(f.year) }),
    ...(f.docId && { docId: f.docId }),
    ...(f.bookmarked && { bookmarked: true }),
  };

  async function start(over?: Partial<{ mode: "practice" | "test"; pool: Pool; count: number; durationMin: number; neg: number; filters: object }>) {
    setBusy(true);
    setError("");
    const m = over?.mode ?? mode;
    const n = over?.count ?? count;
    const res = await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        filters: over?.filters ?? current,
        count: n,
        mode: m,
        pool: over?.pool ?? pool,
        negativeMarking: m === "test" ? (over?.neg ?? neg) : 0,
        ...(m === "test" ? { durationMin: over?.durationMin ?? (duration || Math.max(1, Math.round(n * 0.75))) } : {}),
      }),
    });
    const j = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(j.error || "Could not start. Please try again.");
    router.push(`/session/${j.id}`);
  }

  const seg = (on: boolean) => cx("flex-1 rounded-md px-3 py-2 text-sm font-semibold", on ? "bg-ink text-surface" : "hover:bg-surface-2");
  const scope = f.topic || f.subject || "all your questions";
  const choices = [
    { title: "Practise 10 questions", body: `From ${scope}. You see the answer after each one.`, run: () => start({ mode: "practice", pool: "all", count: 10 }) },
    { title: "Take a mock test", body: "25 questions in 20 minutes, like the real exam.", run: () => start({ mode: "test", pool: "all", count: 25, durationMin: 20, neg: 0.25 }) },
    ...(wrongCount
      ? [{ title: "Fix my mistakes", body: `${wrongCount} question${wrongCount === 1 ? "" : "s"} you got wrong before.`, run: () => start({ mode: "practice", pool: "wrong", count: Math.min(20, wrongCount), filters: {} }) }]
      : []),
    ...(weakTopics ? [{ title: "Work on my weak topics", body: "Topics where you score below 60%.", run: () => start({ mode: "practice", pool: "weak", count: 15, filters: {} }) }] : []),
  ];

  return (
    <div>
      {facets.subjects.length > 1 && (
        <label className="mb-6 flex flex-wrap items-center gap-3 text-[15px]">
          <span className="font-semibold">Subject</span>
          <select className={cx(field, "!w-auto min-w-52")} value={f.subject} onChange={(e) => set("subject", e.target.value)}>
            <option value="">All subjects</option>
            {facets.subjects.map((x) => (
              <option key={x.value} value={x.value}>
                {x.value} ({x.count})
              </option>
            ))}
          </select>
        </label>
      )}

      <ul className="divide-y divide-line border-y border-line">
        {choices.map((c) => (
          <li key={c.title} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4">
            <div className="min-w-0">
              <div className="text-lg font-bold">{c.title}</div>
              <div className="text-sm text-muted">{c.body}</div>
            </div>
            <button disabled={busy || facets.total === 0 || available === 0} onClick={c.run} className={button("primary", "px-6")}>
              {busy ? "Starting…" : "Start"}
            </button>
          </li>
        ))}
      </ul>
      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-bad-soft px-3 py-2 text-sm text-bad">
          {error}
        </p>
      )}

      <details className="mt-8">
        <summary className="cursor-pointer text-[15px] font-semibold text-brand hover:underline">More options</summary>
        <Card className="mt-4">
          <div className="mb-5 flex gap-1 rounded-lg border border-line bg-surface-2 p-1" role="group" aria-label="Mode">
            <button className={seg(mode === "practice")} onClick={() => setMode("practice")}>
              Practice
            </button>
            <button className={seg(mode === "test")} onClick={() => setMode("test")}>
              Timed test
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm">
              <span className="mb-1 block text-muted">Topic</span>
              <select className={field} value={f.topic} onChange={(e) => set("topic", e.target.value)}>
                <option value="">All topics</option>
                {topics.map((x) => (
                  <option key={x.subject + x.value} value={x.value}>
                    {x.value} ({x.count})
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              <span className="mb-1 block text-muted">Difficulty</span>
              <select className={field} value={f.difficulty} onChange={(e) => set("difficulty", e.target.value)}>
                <option value="">Mixed</option>
                {["basic", "intermediate", "advanced"].map((d) => (
                  <option key={d} value={d}>
                    {d[0].toUpperCase() + d.slice(1)}
                  </option>
                ))}
              </select>
            </label>
            {facets.exams.length > 0 && (
              <label className="text-sm">
                <span className="mb-1 block text-muted">Exam</span>
                <select className={field} value={f.exam} onChange={(e) => set("exam", e.target.value)}>
                  <option value="">All exams</option>
                  {facets.exams.map((x) => (
                    <option key={x.value} value={x.value}>
                      {x.value} ({x.count})
                    </option>
                  ))}
                </select>
              </label>
            )}
            {facets.years.length > 0 && (
              <label className="text-sm">
                <span className="mb-1 block text-muted">Year of paper</span>
                <select className={field} value={f.year} onChange={(e) => set("year", e.target.value)}>
                  <option value="">Any year</option>
                  {facets.years.map((x) => (
                    <option key={x.value} value={x.value}>
                      {x.value} ({x.count})
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className="text-sm">
              <span className="mb-1 block text-muted">Questions from</span>
              <select className={field} value={pool} onChange={(e) => setPool(e.target.value as Pool)}>
                <option value="all">Everything</option>
                <option value="unattempted">Not tried yet</option>
                <option value="wrong">Ones I got wrong</option>
                <option value="weak">My weak topics</option>
              </select>
            </label>
            <label className="text-sm">
              <span className="mb-1 block text-muted">How many questions</span>
              <input className={field} type="number" min={1} max={200} value={count} onChange={(e) => setCount(Math.max(1, Math.min(200, Number(e.target.value) || 1)))} />
            </label>
            {mode === "test" && (
              <>
                <label className="text-sm">
                  <span className="mb-1 block text-muted">Minutes</span>
                  <input className={field} type="number" min={0} max={300} placeholder={`Auto (${Math.max(1, Math.round(count * 0.75))})`} value={duration || ""} onChange={(e) => setDuration(Number(e.target.value) || 0)} />
                </label>
                <label className="text-sm">
                  <span className="mb-1 block text-muted">Marks lost for a wrong answer</span>
                  <select className={field} value={neg} onChange={(e) => setNeg(Number(e.target.value))}>
                    <option value={0}>None</option>
                    <option value={0.25}>0.25 (SSC, Banking, Railway)</option>
                    <option value={0.33}>0.33 (UPSC)</option>
                    <option value={0.5}>0.5</option>
                  </select>
                </label>
              </>
            )}
            <label className="flex items-center gap-2 self-end pb-2 text-sm">
              <input type="checkbox" className="accent-[var(--brand)]" checked={f.bookmarked} onChange={(e) => set("bookmarked", e.target.checked)} />
              Only my bookmarks
            </label>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button className={button("primary", "px-6 py-2.5")} disabled={busy || available === 0} onClick={() => start()}>
              {busy ? "Starting…" : mode === "test" ? "Start test" : "Start practice"}
            </button>
            <span className="text-sm text-muted">{available === null ? "" : `${available} matching questions`}</span>
          </div>
        </Card>
      </details>
    </div>
  );
}
