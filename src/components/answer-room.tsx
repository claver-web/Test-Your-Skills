"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Marks } from "./bubble";
import { button, cx } from "./ui";

interface Paper {
  kind: "written" | "interview";
  title: string;
  minutes: number;
  words: string;
  marks: number;
  prompts: string[];
}
interface Result {
  overall: string;
  score: number;
  total: number;
  items: { prompt: string; score: number; good: string; improve: string; outline: string }[];
}
const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
const count = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;

/** Mains answers and interviews: one question at a time against a clock, then the AI examiner's marks. */
export function AnswerRoom({ exam, stage, set }: { exam: string; stage: string; set: string }) {
  const [paper, setPaper] = useState<Paper | null>(null);
  const [error, setError] = useState("");
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [left, setLeft] = useState<number | null>(null);
  const [phase, setPhase] = useState<"write" | "marking" | "done">("write");
  const [result, setResult] = useState<Result | null>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const loaded = useRef(false);

  const load = useCallback(async () => {
    setError("");
    try {
      const res = await fetch(`/api/mock/prompts?${new URLSearchParams({ exam, stage, set })}`);
      const j = await res.json();
      if (!res.ok) throw new Error(j.error);
      setPaper(j);
      setAnswers(j.prompts.map(() => ""));
      setLeft(j.minutes * j.prompts.length * 60);
    } catch (e) {
      setError((e as Error).message || "Could not load the questions.");
    }
  }, [exam, stage, set]);
  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    void load();
  }, [load]);

  const mark = useCallback(async () => {
    if (!paper) return;
    const given = paper.prompts.map((prompt, i) => ({ prompt, answer: answers[i] })).filter((a) => a.answer.trim());
    setPhase("marking");
    setError("");
    if (!given.length) {
      setError("You did not write an answer, so there is nothing to mark.");
      return;
    }
    try {
      const res = await fetch("/api/mock/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ exam, set, answers: given }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "The examiner could not finish marking. Please try again.");
      setResult(j);
      setPhase("done");
    } catch (e) {
      setError(e instanceof TypeError ? "Could not reach the server. Your answers are still here, so try again." : (e as Error).message);
    }
  }, [paper, answers, exam, set]);

  useEffect(() => {
    if (!paper || phase !== "write") return;
    const t = setInterval(() => setLeft((s) => Math.max(0, (s ?? 0) - 1)), 1000);
    return () => clearInterval(t);
  }, [paper, phase]);
  useEffect(() => {
    if (left === 0 && phase === "write") void mark();
  }, [left, phase, mark]);
  useEffect(() => {
    if (!paper || phase === "done") return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [paper, phase]);

  if (!paper)
    return (
      <main className="mx-auto max-w-2xl p-8">
        {error ? (
          <>
            <p role="alert" className="rounded-xl bg-bad-soft px-4 py-3 text-bad">
              {error}
            </p>
            <Link href="/mock" className={button("secondary", "mt-4")}>
              Back to Mock test
            </Link>
          </>
        ) : (
          <p className="text-muted">Opening your paper…</p>
        )}
      </main>
    );

  const interview = paper.kind === "interview";
  const last = idx === paper.prompts.length - 1;
  const next = () => {
    if (last) return void mark();
    setIdx(idx + 1);
    window.scrollTo(0, 0);
    box.current?.focus();
  };

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-10 border-b border-line bg-[#07153a]/95 text-white backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <h1 className="truncate text-xl font-bold">{paper.title}</h1>
          {phase === "write" && (
            <div className="flex shrink-0 items-center gap-3">
              <div role="timer" aria-label="Time left" className={cx("rounded-full px-4 py-1 font-display text-xl font-bold tabular-nums", (left ?? 0) <= 60 ? "bg-bad-soft text-bad" : "bg-surface text-hi ring-1 ring-line")}>
                {clock(left ?? 0)}
              </div>
              <button type="button" onClick={() => confirm("Finish now? The answers you have written will be marked.") && void mark()} className="rounded-full border border-line px-4 py-1.5 font-bold hover:bg-white/15">
                Exit
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
        {phase === "write" && (
          <>
            <Marks total={paper.prompts.length} done={idx} label="Questions completed" className="mb-6" />
            <div className="rounded-2xl bg-surface p-5 sm:p-8">
              <p className="text-muted">
                Question {idx + 1} of {paper.prompts.length}. {paper.marks} marks
              </p>
              <h2 id="prompt" className="read mt-2 !font-sans text-2xl font-semibold leading-snug">
                {paper.prompts[idx]}
              </h2>
              <textarea
                ref={box}
                aria-labelledby="prompt"
                value={answers[idx]}
                maxLength={9000}
                onChange={(e) => setAnswers((a) => a.map((x, i) => (i === idx ? e.target.value : x)))}
                rows={interview ? 7 : 14}
                placeholder={interview ? "Type what you would say to the board" : "Write your answer here"}
                className="mt-5 w-full rounded-xl border-2 border-line bg-surface p-4 text-lg leading-relaxed outline-none focus:border-brand"
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-muted">
                  {count(answers[idx])} words. {interview ? "Short and honest is best." : `Aim for ${paper.words}.`}
                </p>
                <button type="button" onClick={next} className={button("primary", "px-8 py-2.5 text-lg")}>
                  {last ? "Submit for marking" : answers[idx].trim() ? "Save and next" : "Skip"}
                </button>
              </div>
            </div>
          </>
        )}

        {phase === "marking" && (
          <div className="rounded-2xl bg-surface p-8 text-center" aria-live="polite">
            {error ? (
              <>
                <p role="alert" className="rounded-xl bg-bad-soft px-4 py-3 text-bad">
                  {error}
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  {answers.some((a) => a.trim()) && (
                    <button type="button" onClick={mark} className={button("primary")}>
                      Try marking again
                    </button>
                  )}
                  <Link href="/mock" className={button("secondary")}>
                    Back to Mock test
                  </Link>
                </div>
              </>
            ) : (
              <>
                <div className="mb-4 flex justify-center gap-3" aria-hidden>
                  {["A", "B", "C", "D"].map((l, i) => (
                    <span key={l} className="bubble animate-pulse" style={{ "--s": "3rem", animationDelay: `${i * 0.2}s` } as React.CSSProperties}>
                      {l}
                    </span>
                  ))}
                </div>
                <p className="text-xl font-bold">{interview ? "The board is discussing your answers" : "The examiner is reading your answers"}</p>
                <p className="mt-1 text-muted">This can take a minute. Please keep this page open.</p>
              </>
            )}
          </div>
        )}

        {phase === "done" && result && (
          <>
            <p className="font-display text-5xl font-extrabold tabular-nums">
              {result.score} <span className="text-2xl text-muted">of {result.total} marks</span>
            </p>
            <p className="read mt-3 text-lg">{result.overall}</p>
            <p className="mt-2 text-sm text-muted">Marked by AI as a guide. It can be wrong, so check facts against your books.</p>
            <ol className="mt-6 space-y-4">
              {result.items.map((x, i) => (
                <li key={i} className="rounded-2xl bg-surface p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="!font-sans text-lg font-semibold leading-snug">{x.prompt}</h2>
                    <span className="shrink-0 font-display text-2xl font-bold tabular-nums">
                      {x.score}/{paper.marks}
                    </span>
                  </div>
                  <dl className="mt-3 space-y-3">
                    <div>
                      <dt className="font-semibold text-good">What worked</dt>
                      <dd>{x.good}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-warn">What to improve</dt>
                      <dd>{x.improve}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold">A strong answer covers</dt>
                      <dd>
                        <ul className="list-disc pl-5 marker:text-brand">
                          {x.outline.split(/;\s+/).filter(Boolean).map((o, k) => (
                            <li key={k}>{o}</li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ol>
            <Link href="/mock" className={button("primary", "mt-6")}>
              Back to Mock test
            </Link>
          </>
        )}
      </main>
    </div>
  );
}
