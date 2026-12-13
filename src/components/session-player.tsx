"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { SessionView } from "@/lib/session-view";
import { useGuru } from "./guru";
import { QuestionMeta } from "./question-card";
import { Badge, Card, Stat, button, cx, fmtTime } from "./ui";

type Q = SessionView["questions"][number];
type Reveal = NonNullable<Q["reveal"]>;
const L = (i: number) => String.fromCharCode(65 + i);

export function SessionPlayer({ view }: { view: SessionView }) {
  return view.session.finishedAt ? <Review view={view} /> : <Live view={view} />;
}

/* ───────────────────────────── Live session ───────────────────────────── */

function Live({ view }: { view: SessionView }) {
  const { session, questions } = view;
  const router = useRouter();
  const guru = useGuru();
  const isTest = session.mode === "test";

  const [idx, setIdx] = useState(() => {
    const first = questions.findIndex((q) => session.answers[q.id]?.selected == null);
    return first < 0 ? 0 : first;
  });
  const [picked, setPicked] = useState<Record<string, number | null>>(() => Object.fromEntries(questions.map((q) => [q.id, session.answers[q.id]?.selected ?? null])));
  const [reveals, setReveals] = useState<Record<string, Reveal>>(() => Object.fromEntries(questions.filter((q) => q.reveal).map((q) => [q.id, q.reveal!])));
  const [flags, setFlags] = useState<Record<string, boolean>>(() => Object.fromEntries(questions.map((q) => [q.id, !!session.answers[q.id]?.flagged])));
  const [bookmarks, setBookmarks] = useState<Record<string, boolean>>(() => Object.fromEntries(questions.map((q) => [q.id, q.bookmarked])));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [ending, setEnding] = useState(false);

  // Timers. Use the server clock offset so a wrong device clock cannot cheat or break the countdown.
  const skew = useRef(view.serverNow - Date.now());
  const [now, setNow] = useState(() => Date.now() + skew.current);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now() + skew.current), 1000);
    return () => clearInterval(t);
  }, []);
  const deadline = isTest && session.durationSec ? new Date(session.startedAt ?? session.createdAt).getTime() + session.durationSec * 1000 : null;
  const remaining = deadline ? Math.max(0, Math.round((deadline - now) / 1000)) : null;

  const spent = useRef<Record<string, number>>(Object.fromEntries(questions.map((q) => [q.id, session.answers[q.id]?.timeSec ?? 0])));
  const enteredAt = useRef(Date.now());
  const q = questions[idx];

  const timeOn = useCallback((id: string, current: boolean) => (spent.current[id] ?? 0) + (current ? (Date.now() - enteredAt.current) / 1000 : 0), []);
  const goto = useCallback(
    (n: number) => {
      const cur = questions[idx];
      spent.current[cur.id] = timeOn(cur.id, true);
      enteredAt.current = Date.now();
      setIdx(Math.min(questions.length - 1, Math.max(0, n)));
      setError("");
    },
    [idx, questions, timeOn],
  );

  // Tell Guru which question is on screen (server withholds the answer when appropriate)
  useEffect(() => {
    guru.setContext({ questionId: q.id, sessionId: session.id });
    return () => guru.setContext(undefined);
  }, [q.id, session.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = useCallback(
    async (qid: string, selected: number | null, flagged?: boolean) => {
      setSaving(true);
      setError("");
      try {
        const res = await fetch(`/api/sessions/${session.id}/answer`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ qid, selected, timeSec: timeOn(qid, qid === questions[idx]?.id), flagged }),
        });
        const j = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(j.error || "Could not save your answer");
        if (j.reveal) setReveals((r) => ({ ...r, [qid]: j.reveal }));
        return true;
      } catch (e) {
        setError((e as Error).message + ". Check your connection and try again.");
        return false;
      } finally {
        setSaving(false);
      }
    },
    [session.id, timeOn, questions, idx],
  );

  const choose = useCallback(
    async (i: number) => {
      if (!q || saving) return;
      if (!isTest && reveals[q.id]) return; // locked after feedback
      const prev = picked[q.id];
      setPicked((p) => ({ ...p, [q.id]: i }));
      if (!(await save(q.id, i, flags[q.id]))) setPicked((p) => ({ ...p, [q.id]: prev ?? null }));
    },
    [q, saving, isTest, reveals, picked, save, flags],
  );

  const finish = useCallback(async () => {
    if (ending) return;
    setEnding(true);
    // persist time on the current question first
    const cur = questions[idx];
    if (isTest && picked[cur.id] != null) await save(cur.id, picked[cur.id], flags[cur.id]);
    const res = await fetch(`/api/sessions/${session.id}/finish`, { method: "POST" });
    if (!res.ok) {
      setError("Could not submit. Try again.");
      setEnding(false);
      return;
    }
    router.refresh();
  }, [ending, questions, idx, isTest, picked, flags, save, session.id, router]);

  // auto-submit when time runs out
  useEffect(() => {
    if (remaining === 0 && !ending) finish();
  }, [remaining, ending, finish]);

  // keyboard shortcuts
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.matches?.("input,textarea,select") || e.metaKey || e.ctrlKey) return;
      const k = e.key.toLowerCase();
      const n = ["a", "b", "c", "d", "e", "f"].indexOf(k) >= 0 ? ["a", "b", "c", "d", "e", "f"].indexOf(k) : /^[1-6]$/.test(k) ? Number(k) - 1 : -1;
      if (n >= 0 && n < q.options.length) choose(n);
      else if (k === "arrowright" || k === "n") goto(idx + 1);
      else if (k === "arrowleft" || k === "p") goto(idx - 1);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [q, choose, goto, idx]);

  const answered = Object.values(picked).filter((v) => v != null).length;
  const rev = reveals[q.id];
  const sel = picked[q.id];
  const urgent = remaining !== null && remaining <= 60;

  const status = (id: string, i: number) => {
    const a = picked[id];
    const base = "grid h-9 w-9 place-items-center rounded-lg border text-sm font-medium transition";
    if (i === idx) return cx(base, "border-brand bg-brand text-brand-fg");
    if (flags[id]) return cx(base, "border-warn bg-warn-soft text-warn");
    if (!isTest && reveals[id]) return cx(base, picked[id] === reveals[id].answerIndex ? "border-good bg-good-soft text-good" : "border-bad bg-bad-soft text-bad");
    if (a != null) return cx(base, "border-brand/50 bg-brand-soft text-brand");
    return cx(base, "border-line hover:bg-surface-2");
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Badge tone={isTest ? "warn" : "brand"}>{isTest ? "Timed test" : "Practice"}</Badge>
            {isTest && session.negativeMarking > 0 && <Badge>−{session.negativeMarking} per wrong</Badge>}
          </div>
          <h1 className="mt-1 truncate text-xl font-semibold">{session.title}</h1>
        </div>
        <div className="flex items-center gap-3">
          {remaining !== null && (
            <div className={cx("rounded-xl border px-3 py-1.5 font-mono text-lg tabular-nums", urgent ? "border-bad bg-bad-soft text-bad" : "border-line bg-surface")} role="timer" aria-label="Time remaining">
              {String(Math.floor(remaining / 60)).padStart(2, "0")}:{String(remaining % 60).padStart(2, "0")}
            </div>
          )}
          <button className={button(isTest ? "primary" : "secondary")} onClick={() => setConfirmEnd(true)}>
            {isTest ? "Submit test" : "Finish"}
          </button>
        </div>
      </div>

      <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={answered}>
        <div className="h-full bg-brand transition-all" style={{ width: `${(answered / questions.length) * 100}%` }} />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_220px]">
        <Card className="p-5 sm:p-7">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div className="text-sm text-muted">
              Question {idx + 1} of {questions.length}
            </div>
            <div className="flex items-center gap-1">
              {isTest && (
                <button
                  className={cx("rounded-lg px-2.5 py-1 text-sm", flags[q.id] ? "bg-warn-soft text-warn" : "text-muted hover:bg-surface-2")}
                  aria-pressed={!!flags[q.id]}
                  onClick={() => {
                    const v = !flags[q.id];
                    setFlags((f) => ({ ...f, [q.id]: v }));
                    save(q.id, picked[q.id] ?? null, v);
                  }}
                >
                  {flags[q.id] ? "Marked for review" : "Mark for review"}
                </button>
              )}
              <button
                className={cx("rounded-lg p-1.5 hover:bg-surface-2", bookmarks[q.id] ? "text-warn" : "text-muted")}
                aria-pressed={!!bookmarks[q.id]}
                aria-label="Bookmark"
                onClick={async () => {
                  const v = !bookmarks[q.id];
                  setBookmarks((b) => ({ ...b, [q.id]: v }));
                  await fetch(`/api/questions/${q.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bookmarked: v }) });
                }}
              >
                <svg viewBox="0 0 24 24" width="20" height="20" fill={bookmarks[q.id] ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
                  <path d="M6 3h12v18l-6-4-6 4V3z" />
                </svg>
              </button>
            </div>
          </div>
          {!isTest && <QuestionMeta q={q} />}

          <p className="read mt-4 whitespace-pre-line text-xl font-medium">{q.text}</p>

          <ul className="mt-5 space-y-2.5" role="radiogroup" aria-label="Options">
            {q.options.map((o, i) => {
              const isSel = sel === i;
              const isCorrect = !!rev && i === rev.answerIndex;
              const isWrong = !!rev && isSel && i !== rev.answerIndex;
              return (
                <li key={i}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={isSel}
                    disabled={!isTest && !!rev}
                    onClick={() => (isTest && isSel ? (setPicked((p) => ({ ...p, [q.id]: null })), save(q.id, null, flags[q.id])) : choose(i))}
                    className={cx(
                      "flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-base transition",
                      isCorrect ? "border-good bg-good-soft" : isWrong ? "border-bad bg-bad-soft" : isSel ? "border-ink bg-surface-2" : "border-line hover:bg-surface-2 disabled:hover:bg-transparent",
                    )}
                  >
                    <span className="bubble mt-0.5" data-state={isCorrect ? "right" : isWrong ? "wrong" : isSel ? "on" : undefined}>{L(i)}</span>
                    <span className="font-serif text-[17px] leading-relaxed">{o}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          {rev && !isTest && (
            <div className="mt-5 rounded-xl bg-surface-2 p-4 leading-relaxed" aria-live="polite">
              <p className="font-semibold">{sel === rev.answerIndex ? <span className="text-good">✓ Correct</span> : <span className="text-bad">✗ Incorrect · the answer is {L(rev.answerIndex)}</span>}</p>
              {rev.explanation && <p className="mt-2 whitespace-pre-line text-[15px] text-muted">{rev.explanation}</p>}
              {!rev.answerFromSource && <p className="mt-2 text-xs text-warn">This answer was worked out by the AI or collected from the web, so verify it if it matters.</p>}
              <button
                className={button("secondary", "mt-3")}
                onClick={() => guru.ask("Explain this question in detail. Why is the correct option right and why are the others wrong? Add a memory trick.", { questionId: q.id, sessionId: session.id })}
              >
                Explain this
              </button>
            </div>
          )}

          {error && (
            <p role="alert" className="mt-4 rounded-lg bg-bad-soft px-3 py-2 text-sm text-bad">
              {error}
            </p>
          )}

          <div className="mt-6 flex items-center justify-between gap-2">
            <button className={button("secondary")} onClick={() => goto(idx - 1)} disabled={idx === 0}>
              Previous
            </button>
            {isTest && sel != null && (
              <button className={button("ghost")} onClick={() => (setPicked((p) => ({ ...p, [q.id]: null })), save(q.id, null, flags[q.id]))}>
                Clear answer
              </button>
            )}
            {idx < questions.length - 1 ? (
              <button className={button("primary")} onClick={() => goto(idx + 1)}>
                {isTest ? (sel != null ? "Save and next" : "Skip") : "Next"}
              </button>
            ) : (
              <button className={button("primary")} onClick={() => setConfirmEnd(true)}>
                Finish
              </button>
            )}
          </div>
        </Card>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <Card className="p-4">
            <div className="mb-3 text-sm font-semibold">Questions</div>
            <div className="flex flex-wrap gap-1.5">
              {questions.map((x, i) => (
                <button key={x.id} className={status(x.id, i)} onClick={() => goto(i)} aria-label={`Question ${i + 1}${picked[x.id] != null ? ", answered" : ""}${flags[x.id] ? ", marked" : ""}`}>
                  {i + 1}
                </button>
              ))}
            </div>
            <div className="mt-4 space-y-1 text-xs text-muted">
              <div>
                Answered: <b className="text-ink">{answered}</b> / {questions.length}
              </div>
              {isTest && (
                <div>
                  Marked: <b className="text-ink">{Object.values(flags).filter(Boolean).length}</b>
                </div>
              )}
            </div>
          </Card>
        </aside>
      </div>

      {confirmEnd && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-label="Confirm end of session">
          <div className="w-full max-w-sm rounded-2xl bg-surface p-6 shadow-xl">
            <h2 className="text-lg font-semibold">{isTest ? "Submit the test?" : "End this session?"}</h2>
            <p className="mt-2 text-sm text-muted">
              You answered {answered} of {questions.length} questions.
              {answered < questions.length && ` ${questions.length - answered} unanswered ${isTest ? "will count as skipped." : "will not be recorded."}`}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button className={button("secondary")} onClick={() => setConfirmEnd(false)} disabled={ending}>
                Keep going
              </button>
              <button className={button("primary")} onClick={finish} disabled={ending}>
                {ending ? "Submitting…" : isTest ? "Submit" : "End & see results"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ───────────────────────────── Review / results ───────────────────────────── */

function Review({ view }: { view: SessionView }) {
  const { session, questions, result } = view;
  const guru = useGuru();
  const [filter, setFilter] = useState<"all" | "wrong" | "skipped" | "correct">("all");
  const isTest = session.mode === "test";

  const rows = useMemo(
    () =>
      questions.map((q, i) => {
        const a = session.answers[q.id];
        const sel = a?.selected ?? null;
        const state: "correct" | "wrong" | "skipped" = sel === null ? "skipped" : sel === q.reveal?.answerIndex ? "correct" : "wrong";
        return { q, i, sel, state, time: a?.timeSec ?? 0 };
      }),
    [questions, session.answers],
  );
  const attempted = rows.filter((r) => r.sel !== null).length;
  const correct = rows.filter((r) => r.state === "correct").length;
  const wrongIds = rows.filter((r) => r.state === "wrong").map((r) => r.q.id);
  const accuracy = attempted ? Math.round((correct / attempted) * 100) : 0;

  // per-topic breakdown
  const byTopic = useMemo(() => {
    const m = new Map<string, { c: number; n: number }>();
    rows.forEach((r) => {
      if (r.sel === null) return;
      const cur = m.get(r.q.topic) ?? { c: 0, n: 0 };
      cur.n++;
      if (r.state === "correct") cur.c++;
      m.set(r.q.topic, cur);
    });
    return [...m.entries()].map(([topic, v]) => ({ topic, ...v, acc: Math.round((v.c / v.n) * 100) })).sort((a, b) => a.acc - b.acc);
  }, [rows]);

  const shown = rows.filter((r) => filter === "all" || r.state === filter);
  const [retrying, setRetrying] = useState(false);
  const router = useRouter();

  async function retryWrong() {
    setRetrying(true);
    const res = await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ filters: {}, count: Math.min(200, wrongIds.length), mode: "practice", questionIds: wrongIds, title: `Retry: ${session.title}` }),
    });
    const j = await res.json().catch(() => ({}));
    setRetrying(false);
    if (res.ok) router.push(`/session/${j.id}`);
  }

  return (
    <div>
      <div className="mb-6">
        <Badge tone={isTest ? "warn" : "brand"}>{isTest ? "Test result" : "Session summary"}</Badge>
        <h1 className="mt-1 text-2xl font-semibold">{session.title}</h1>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {isTest ? <Stat label="Score" value={`${result?.score ?? 0}`} hint={`out of ${questions.length}`} /> : <Stat label="Correct" value={`${correct}/${questions.length}`} />}
        <Stat label="Accuracy" value={`${accuracy}%`} hint={`${attempted} attempted`} />
        <Stat label="Wrong / skipped" value={`${rows.filter((r) => r.state === "wrong").length} / ${rows.filter((r) => r.state === "skipped").length}`} />
        <Stat label="Avg time" value={attempted ? fmtTime(Math.round((result?.time ?? 0) / Math.max(1, attempted))) : "–"} hint="per attempted question" />
      </div>

      {byTopic.length > 0 && (
        <Card className="mb-6">
          <h2 className="mb-3 font-semibold">Topic breakdown</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {byTopic.map((t) => (
              <li key={t.topic} className="flex items-center justify-between rounded-lg bg-surface-2 px-3 py-2 text-sm">
                <span className="truncate">{t.topic}</span>
                <span className={cx("ml-3 shrink-0 font-medium tabular-nums", t.acc >= 70 ? "text-good" : t.acc >= 40 ? "text-warn" : "text-bad")}>
                  {t.c}/{t.n}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="mb-6 flex flex-wrap gap-2">
        {wrongIds.length > 0 && (
          <button className={button("primary")} onClick={retryWrong} disabled={retrying}>
            Practise my mistakes
          </button>
        )}
        <Link href="/practice" className={button("secondary")}>
          New session
        </Link>
        <Link href="/performance" className={button("secondary")}>
          Full performance
        </Link>
        <button className={button("secondary", "text-brand")} onClick={() => guru.ask(`I just finished "${session.title}" scoring ${correct}/${questions.length}. My weakest topics here: ${byTopic.slice(0, 3).map((t) => t.topic).join(", ") || "none"}. What should I do next?`)}>
          ✨ Ask Guru what to do next
        </button>
      </div>

      <div className="mb-4 flex flex-wrap gap-1 rounded-xl border border-line bg-surface p-1" role="tablist">
        {(["all", "wrong", "skipped", "correct"] as const).map((f) => (
          <button key={f} role="tab" aria-selected={filter === f} onClick={() => setFilter(f)} className={cx("rounded-lg px-3 py-1.5 text-sm font-medium capitalize", filter === f ? "bg-brand text-brand-fg" : "text-muted hover:bg-surface-2")}>
            {f} ({f === "all" ? rows.length : rows.filter((r) => r.state === f).length})
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {shown.map(({ q, i, sel, state, time }) => (
          <article key={q.id} className="rounded-2xl border border-line bg-surface p-5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <QuestionMeta q={q} />
              <div className="flex items-center gap-2 text-xs text-muted">
                <Badge tone={state === "correct" ? "good" : state === "wrong" ? "bad" : "neutral"}>{state}</Badge>
                {time > 0 && <span>{fmtTime(time)}</span>}
              </div>
            </div>
            <p className="whitespace-pre-line font-medium leading-relaxed">
              <span className="mr-2 text-muted">{i + 1}.</span>
              {q.text}
            </p>
            <ul className="mt-3 space-y-1.5">
              {q.options.map((o, k) => {
                const right = k === q.reveal?.answerIndex;
                const mine = k === sel;
                return (
                  <li key={k} className={cx("flex gap-3 rounded-lg border px-3 py-2 text-[15px]", right ? "border-good bg-good-soft" : mine ? "border-bad bg-bad-soft" : "border-transparent")}>
                    <span className="font-semibold text-muted">{L(k)}.</span>
                    <span>
                      {o}
                      {right && <b className="ml-2 text-good">✓ correct</b>}
                      {mine && !right && <b className="ml-2 text-bad">your answer</b>}
                    </span>
                  </li>
                );
              })}
            </ul>
            {q.reveal?.explanation && <p className="mt-3 whitespace-pre-line rounded-xl bg-surface-2 p-3 text-sm leading-relaxed text-muted">{q.reveal.explanation}</p>}
            <button className="mt-3 text-sm font-medium text-brand hover:underline" onClick={() => guru.ask("Explain this question simply and why the other options are wrong.", { questionId: q.id, sessionId: session.id })}>
              Explain this
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
