"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Facets } from "@/lib/db";
import { Bubble } from "./bubble";
import { Gaze } from "./gaze";
import { CountPicker, SubjectPicker } from "./practice-pickers";
import { Card, button, cx } from "./ui";

const field = "w-full rounded-md border-2 border-line bg-surface px-3 py-2 text-base outline-none focus:border-brand";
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
  const [chosen, setChosen] = useState<number | null>(null);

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
        ...(m === "test" ? { durationMin: over?.durationMin ?? (duration || Math.max(1, Math.round(n * 0.75))) } : {}),
      }),
    });
    const j = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setChosen(null);
      return setError(j.error || "Could not start. Please try again.");
    }
    router.push(`/session/${j.id}`);
  }

  const seg = (on: boolean) => cx("flex-1 rounded-full px-3 py-2 text-[15px] font-semibold", on ? "bg-ink text-surface" : "hover:bg-surface-2");
  const scope = f.topic || (f.subjects.length > 2 ? `${f.subjects.length} subjects` : f.subjects.join(" and ")) || "all subjects";
  const minutes = Math.max(1, Math.round(n * 0.8));
  const many = (x: number) => `${x} question${x === 1 ? "" : "s"}`;
  const choices = [
    { title: `Practise ${many(n)}`, body: `From ${scope}. You see the answer after each one.`, run: () => start({ mode: "practice", pool: "all", count: n }) },
    { title: "Take a mock test", body: `${many(n)} in ${minutes} ${minutes === 1 ? "minute" : "minutes"}, with a quarter mark off for wrong answers.`, run: () => start({ mode: "test", pool: "all", count: n, durationMin: minutes, neg: 0.25 }) },
    ...(wrongCount
      ? [{ title: "Fix my mistakes", body: `${wrongCount} question${wrongCount === 1 ? "" : "s"} you got wrong before.`, run: () => start({ mode: "practice", pool: "wrong", count: Math.min(20, wrongCount), filters: {} }) }]
      : []),
    ...(weakTopics ? [{ title: "Work on my weak topics", body: "Topics where you score below 60%.", run: () => start({ mode: "practice", pool: "weak", count: 15, filters: {} }) }] : []),
  ];

  return (
    <div>
      <div className="mb-6 grid gap-5 rounded-2xl bg-surface p-5 sm:grid-cols-2 sm:p-6">
        <SubjectPicker subjects={facets.subjects} total={facets.total} value={f.subjects} onChange={(v) => set("subjects", v)} />
        <CountPicker value={n} max={max} onChange={setCount} />
      </div>

      <Gaze>
        <ul className="space-y-3">
          {choices.map((c, i) => {
            const l = String.fromCharCode(65 + i);
            const on = chosen === i;
            return (
              <li key={c.title}>
                <button
                  type="button"
                  disabled={busy || facets.total === 0 || available === 0}
                  onClick={() => (setChosen(i), c.run())}
                  data-fresh={on || undefined}
                  data-verdict={on ? "right" : undefined}
                  className="answer flex w-full items-center gap-5 rounded-2xl p-4 text-left disabled:cursor-not-allowed sm:p-5"
                >
                  <Bubble letter={l} state={on ? "right" : "cast"} size="4rem" i={i * 2} burst={on} />
                  <span className="min-w-0">
                    <span className="block font-display text-2xl font-bold leading-tight">{c.title}</span>
                    <span className="block text-base text-muted">{on ? "Setting out your sheet…" : c.body}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </Gaze>
      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-bad-soft px-3 py-2 text-sm text-bad">
          {error}
        </p>
      )}

      <details className="mt-8">
        <summary className="cursor-pointer text-[15px] font-semibold text-brand hover:underline">More options</summary>
        <Card className="mt-4">
          <div className="mb-5 flex gap-1 rounded-full bg-surface-2 p-1" role="group" aria-label="Mode">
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
            {mode === "test" && (
              <>
                <label className="text-sm">
                  <span className="mb-1 block text-muted">Minutes</span>
                  <input className={field} type="number" min={0} max={300} placeholder={`Auto (${Math.max(1, Math.round(n * 0.75))})`} value={duration || ""} onChange={(e) => setDuration(Number(e.target.value) || 0)} />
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
