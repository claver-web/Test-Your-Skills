"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { SessionView } from "@/lib/session-view";
import { Bubble, Marks } from "./bubble";
import { QuestionText } from "./question-text";
import { button, cx } from "./ui";

/** Drop the number the question had in its original paper. */
const stem = (t: string) => t.replace(/^\s*Q\.?\s*\d+\s*[.):]?\s*/i, "") || t;
const L = (i: number) => String.fromCharCode(65 + i);
const clock = (s: number) => [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, "0")).join(":");

/** A mock test under exam conditions: a clock, one question at a time, forward only. The one way out is Exit, which marks the paper. */
export function ExamRoom({ view }: { view: SessionView }) {
  const { session, questions } = view;
  const router = useRouter();
  const [idx, setIdx] = useState(Math.min(session.at ?? 0, questions.length - 1));
  const [picked, setPicked] = useState<number | null>(() => session.answers[questions[Math.min(session.at ?? 0, questions.length - 1)]?.id]?.selected ?? null);
  const [answered, setAnswered] = useState(() => questions.filter((q) => session.answers[q.id]?.selected != null).length);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [leaving, setLeaving] = useState(false);
  const enteredAt = useRef(0);
  const ending = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const q = questions[idx];
  const last = idx === questions.length - 1;
  // Which section this question is in, and its place there.
  const here = (() => {
    let start = 0;
    for (const s of session.sections ?? []) {
      if (idx < start + s.count) return { ...s, n: idx - start + 1 };
      start += s.count;
    }
    return { name: q.subject, count: questions.length, marks: session.marks ?? 1, negative: session.negativeMarking, n: idx + 1 };
  })();

  // The server's clock decides, so changing the computer's time does not help.
  const deadline = new Date(session.startedAt ?? session.createdAt).getTime() + (session.durationSec ?? 0) * 1000;
  const skew = useRef(0);
  const [left, setLeft] = useState(() => Math.max(0, Math.round((deadline - view.serverNow) / 1000)));
  useEffect(() => {
    skew.current = view.serverNow - Date.now();
    enteredAt.current = Date.now();
    const t = setInterval(() => setLeft(Math.max(0, Math.round((deadline - (Date.now() + skew.current)) / 1000))), 1000);
    return () => clearInterval(t);
  }, [deadline, view.serverNow]);

  const send = useCallback(
    async (leave: boolean) => {
      const res = await fetch(`/api/sessions/${session.id}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ qid: q.id, selected: picked, timeSec: (Date.now() - enteredAt.current) / 1000, leave }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Your answer was not saved. Try again.");
    },
    [picked, q.id, session.id],
  );

  const finish = useCallback(async () => {
    if (ending.current) return;
    ending.current = true;
    setBusy(true);
    setError("");
    try {
      if (picked !== null) await send(true).catch(() => {}); // the clock may already have closed this question
      const res = await fetch(`/api/sessions/${session.id}/finish`, { method: "POST" });
      if (!res.ok) throw new Error();
      router.replace(`/session/${session.id}`);
    } catch {
      ending.current = false;
      setBusy(false);
      dialog.current?.close();
      setError("Could not submit your test. Check your connection and try again.");
    }
  }, [picked, send, session.id, router]);

  useEffect(() => {
    if (left === 0) void finish();
  }, [left, finish]);

  async function next() {
    if (busy) return;
    if (last) return setLeaving(true);
    setBusy(true);
    setError("");
    try {
      await send(true);
      if (picked !== null) setAnswered((n) => n + 1);
      setIdx(idx + 1);
      setPicked(null);
      enteredAt.current = Date.now();
      window.scrollTo(0, 0);
    } catch (e) {
      setError(e instanceof TypeError ? "Could not reach the server. Check your connection and try again." : (e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  // Closing the tab by accident should ask first. The clock keeps running either way.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => !ending.current && e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);
  useEffect(() => {
    if (leaving) dialog.current?.showModal();
  }, [leaving]);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || leaving) return;
      const n = "abcd".indexOf(e.key.toLowerCase());
      if (n >= 0 && n < q.options.length) setPicked(n);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [q, leaving]);

  const done = answered + (picked !== null ? 1 : 0);
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 border-b border-line bg-[#07153a]/95 text-white backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold">{session.title}</h1>
            <p className="text-sm text-white/80">
              Question {idx + 1} of {questions.length}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <div role="timer" aria-label="Time left" className={cx("rounded-full px-4 py-1 font-display text-xl font-bold tabular-nums", left <= 60 ? "bg-bad-soft text-bad" : "bg-surface text-hi ring-1 ring-line")}>
              {clock(left)}
            </div>
            <button type="button" onClick={() => setLeaving(true)} className="rounded-full border border-line px-4 py-1.5 font-bold hover:bg-white/15">
              Exit
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6">
        {(session.sections?.length ?? 0) > 1 && (
          <ol className="mb-4 flex gap-1 overflow-x-auto" aria-label="Sections">
            {session.sections!.map((s) => (
              <li key={s.name} aria-current={s.name === here.name ? "step" : undefined} className={cx("flex-1 whitespace-nowrap border-b-4 px-2 pb-1.5 text-center text-[15px]", s.name === here.name ? "border-brand font-bold" : "border-line text-muted")}>
                {s.name}
              </li>
            ))}
          </ol>
        )}
        <Marks total={questions.length} done={idx} label="Questions completed" className="mb-6" />
        <div className="rounded-2xl bg-surface p-5 sm:p-8">
          <p className="float-right ml-4 whitespace-nowrap text-sm font-semibold text-muted">
            +{here.marks} / {here.negative ? `−${here.negative}` : "0"}
          </p>
          <p className="text-muted">
            {here.name}, question {here.n} of {here.count}. {q.topic}
          </p>
          <p className="read mt-3 whitespace-pre-line text-2xl font-semibold leading-snug"><QuestionText text={stem(q.text)} /></p>
          <ul key={q.id} className="mt-6 space-y-3" role="radiogroup" aria-label="Options">
            {q.options.map((o, i) => (
              <li key={i}>
                <button type="button" role="radio" aria-checked={picked === i} disabled={busy} onClick={() => setPicked(picked === i ? null : i)} data-verdict={picked === i ? "on" : undefined} className="answer flex w-full items-start gap-4 rounded-2xl p-3 text-left">
                  <Bubble letter={L(i)} state={picked === i ? "on" : undefined} size="2.75rem" />
                  <span className="self-center text-lg leading-snug">{o}</span>
                </button>
              </li>
            ))}
          </ul>
          {error && (
            <p role="alert" className="mt-5 rounded-xl bg-bad-soft px-4 py-3 text-bad">
              {error}
            </p>
          )}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-muted">You cannot come back to a question after moving on.</p>
            <button type="button" className={button("primary", "px-8 py-2.5 text-lg")} disabled={busy} onClick={next}>
              {last ? "Submit test" : picked === null ? "Skip" : "Save and next"}
            </button>
          </div>
        </div>
      </main>

      <dialog ref={dialog} onClose={() => setLeaving(false)} aria-labelledby="exit-title" className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl bg-surface p-6 text-ink backdrop:bg-black/60">
        <h2 id="exit-title" className="text-2xl font-bold">
          {last ? "Submit your test?" : "Exit the test?"}
        </h2>
        <p className="mt-2 text-muted">
          Your test will be marked now. You answered {done} of {questions.length}. {questions.length - done > 0 ? `The other ${questions.length - done} count as not attempted and score zero.` : ""} You cannot reopen it.
        </p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" className={button("secondary")} disabled={busy} onClick={() => dialog.current?.close()}>
            Keep going
          </button>
          <button type="button" className={button("primary")} disabled={busy} onClick={finish}>
            {busy ? "Marking…" : last ? "Submit and see marks" : "Exit and see marks"}
          </button>
        </div>
      </dialog>
    </div>
  );
}
