"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Facets } from "@/lib/db";
import { Icon } from "./icon";
import { CountPicker, SubjectPicker } from "./practice-pickers";
import { Card, button, cx } from "./ui";

const field = "w-full rounded-xl border border-line bg-bg px-3 py-2 text-base outline-none focus:border-brand";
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
    subjects: initial.subject ? [initial.subject] : ([] as string[]),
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

  const set = (k: keyof typeof f, v: string | boolean | string[]) => setF((cur) => ({ ...cur, [k]: v, ...(k === "subjects" ? { topic: "" } : {}) }));
  const topics = facets.topics.filter((t) => !f.subjects.length || f.subjects.includes(t.subject));
  const max = Math.max(1, Math.min(200, available ?? 200));
  const n = Math.min(count, max);

  // Live count of matching questions, so Start is disabled when nothing matches.
  useEffect(() => {
    const sp = new URLSearchParams({ pageSize: "1" });
    for (const [k, v] of Object.entries(f)) {
      if (Array.isArray(v)) v.forEach((x) => sp.append(k, x));
      else if (v) sp.set(k, v === true ? "1" : v);
    }
    const ac = new AbortController();
    fetch(`/api/questions?${sp}`, { signal: ac.signal })
      .then((r) => r.json())
      .then((j) => setAvailable(j.total))
      .catch(() => {});
    return () => ac.abort();
  }, [f]);

  const current = {
    ...(f.exam && { exam: f.exam }),
    ...(f.subjects.length && { subjects: f.subjects }),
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
    const n = over?.count ?? Math.min(count, max);
    const res = await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        filters: over?.filters ?? current,
        count: n,
        mode: m,
        pool: over?.pool ?? pool,
        negativeMarking: m === "test" ? (over?.neg ?? neg) : 0,
        ...(m === "test" ? { durationMin: over?.durationMin ?? (duration || Math.max(1, Math.round(n * 0.8))) } : {}),
      }),
    });
    const j = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(j.error || "Could not start. Please try again.");
    router.push(`/session/${j.id}`);
  }

  const seg = (on: boolean) => cx("flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl px-3 text-base font-semibold", on ? "bg-fill text-white" : "text-muted hover:text-ink");
  const minutes = duration || Math.max(1, Math.round(n * 0.8));
  const extra = [
    ...(wrongCount
      ? [{ title: "Fix my mistakes", body: `${wrongCount} question${wrongCount === 1 ? "" : "s"} you got wrong before.`, tone: "badge-violet", icon: "warn" as const, run: () => start({ mode: "practice", pool: "wrong", count: Math.min(20, wrongCount), filters: {} }) }]
      : []),
    ...(weakTopics ? [{ title: "Work on my weak topics", body: "Topics where you score below 60%.", tone: "badge-orange", icon: "target" as const, run: () => start({ mode: "practice", pool: "weak", count: 15, filters: {} }) }] : []),
  ];

  return (
    <div>
      <div className="grid gap-5 lg:grid-cols-2">
        {/* The open list has to lie over the cards below it. */}
        <Card className="relative z-20">
          <SubjectPicker subjects={facets.subjects} total={facets.total} value={f.subjects} onChange={(v) => set("subjects", v)} />
          <p className="mt-3 text-sm text-muted">Choose one subject, several, or keep them all.</p>
        </Card>
        <Card>
          <CountPicker value={n} max={max} onChange={setCount} />
        </Card>
        <Card className="lg:col-span-2">
          <h2 className="mb-3 text-lg font-bold">Select style</h2>
          <div className="flex gap-1 rounded-2xl border border-line bg-bg p-1" role="group" aria-label="Mode">
            <button type="button" aria-pressed={mode === "practice"} className={seg(mode === "practice")} onClick={() => setMode("practice")}>
              <Icon name="learn" /> Practice
            </button>
            <button type="button" aria-pressed={mode === "test"} className={seg(mode === "test")} onClick={() => setMode("test")}>
              <Icon name="clock" /> Timed test
            </button>
          </div>
          <p className="mt-3 text-center text-[15px] text-muted">
            {mode === "practice" ? "You see the answer after each question." : `${minutes} ${minutes === 1 ? "minute" : "minutes"}. ${neg ? `Each wrong answer costs ${neg} marks.` : "No marks lost for wrong answers."}`}
          </p>
        </Card>
      </div>

      <button type="button" className={button("primary", "mt-5 min-h-14 w-full text-lg")} disabled={busy || facets.total === 0 || available === 0} onClick={() => start()}>
        {busy ? "Starting…" : mode === "test" ? "Start test" : "Start practice"} <Icon name="next" />
      </button>
      {available === 0 && <p className="mt-3 text-center text-warn">No questions match these choices.</p>}

      {extra.length > 0 && (
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {extra.map((c) => (
            <li key={c.title}>
              <button type="button" disabled={busy} onClick={c.run} className="answer flex w-full items-center gap-4 rounded-2xl p-4 text-left disabled:opacity-60">
                <span className={cx("grid h-13 w-13 shrink-0 place-items-center rounded-full", c.tone)}>
                  <Icon name={c.icon} size={26} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-bold leading-snug">{c.title}</span>
                  <span className="block text-[15px] text-muted">{c.body}</span>
                </span>
                <Icon name="next" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-bad-soft px-3 py-2 text-sm text-bad">
          {error}
        </p>
      )}

      <details className="mt-8">
        <summary className="cursor-pointer text-[15px] font-semibold text-brand hover:underline">More options</summary>
        <Card className="mt-4">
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
            {mode === "test" && (
              <>
                <label className="text-sm">
                  <span className="mb-1 block text-muted">Minutes</span>
                  <input className={field} type="number" min={0} max={300} placeholder={`Auto (${Math.max(1, Math.round(n * 0.8))})`} value={duration || ""} onChange={(e) => setDuration(Number(e.target.value) || 0)} />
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
              <input type="checkbox" className="accent-[var(--fill)]" checked={f.bookmarked} onChange={(e) => set("bookmarked", e.target.checked)} />
              Only my bookmarks
            </label>
          </div>

          <p className="mt-5 text-sm text-muted">{available === null ? "" : `${available} matching questions`}</p>
        </Card>
      </details>
    </div>
  );
}
