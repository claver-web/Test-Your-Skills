"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Md } from "./md";
import { useGuru } from "./guru";
import { Badge, Card, button, cx } from "./ui";

export interface LQ {
  chapterId: string;
  chapter?: string;
  question: string;
  options: string[];
  answer_index: number;
  explanation: string;
  level: "basic" | "intermediate" | "advanced";
}

interface Summary {
  xpGained: number;
  xp: number;
  level: number;
  leveledUp: boolean;
  title: string;
  outcome: { chapterId: string; score: number; completedNow: boolean }[];
  newBadges: { id: string; name: string; emoji: string; desc: string }[];
}

const L = (i: number) => String.fromCharCode(65 + i);
const shuffle = <T,>(a: T[]) => {
  const x = [...a];
  for (let i = x.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (x.length > 0 ? i + 1 : 1));
    [x[i], x[j]] = [x[j], x[i]];
  }
  return x;
};

/** Shuffle options per question so retakes are not memorised by position. */
function prepare(qs: LQ[]): LQ[] {
  return qs.map((q) => {
    const order = shuffle(q.options.map((_, i) => i));
    return { ...q, options: order.map((i) => q.options[i]), answer_index: order.indexOf(q.answer_index) };
  });
}

export function QuizRunner({
  questions,
  kind,
  backHref,
  nextHref,
  nextLabel,
  title,
}: {
  questions: LQ[];
  kind: "chapter" | "revision";
  backHref: string;
  nextHref?: string;
  nextLabel?: string;
  title?: string;
}) {
  const guru = useGuru();
  const [round, setRound] = useState(0);
  const qs = useMemo(() => prepare(questions), [questions, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<{ chapterId: string; ok: boolean }[]>([]);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const q = qs[i];
  const done = i >= qs.length;
  const correctCount = answers.filter((a) => a.ok).length;

  function pick(n: number) {
    if (picked !== null) return;
    setPicked(n);
    const ok = n === q.answer_index;
    setAnswers((a) => [...a, { chapterId: q.chapterId, ok }]);
    setCombo((c) => {
      const nc = ok ? c + 1 : 0;
      setBestCombo((b) => Math.max(b, nc));
      return nc;
    });
  }

  async function finish(finalAnswers = answers) {
    setSaving(true);
    setError("");
    const byCh = new Map<string, { correct: number; total: number }>();
    finalAnswers.forEach((a) => {
      const c = byCh.get(a.chapterId) ?? { correct: 0, total: 0 };
      c.total++;
      if (a.ok) c.correct++;
      byCh.set(a.chapterId, c);
    });
    try {
      const res = await fetch("/api/learn/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, results: [...byCh.entries()].map(([chapterId, v]) => ({ chapterId, ...v })) }),
      });
      if (!res.ok) throw new Error("Could not save your result");
      setSummary(await res.json());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  function next() {
    setPicked(null);
    setI((v) => v + 1);
  }

  function retry() {
    setRound((r) => r + 1);
    setI(0);
    setPicked(null);
    setAnswers([]);
    setCombo(0);
    setBestCombo(0);
    setSummary(null);
  }

  if (!qs.length) return <Card>No questions available yet.</Card>;

  if (done) {
    const pct = Math.round((correctCount / qs.length) * 100);
    const passed = pct >= 60;
    const emoji = pct === 100 ? "🏆" : pct >= 80 ? "🎉" : passed ? "👍" : "💪";
    const completed = summary?.outcome.some((o) => o.completedNow);
    return (
      <Card className="text-center">
        <div className="text-6xl" aria-hidden>
          {emoji}
        </div>
        <h2 className="mt-2 text-2xl font-semibold">
          {correctCount} / {qs.length} correct · {pct}%
        </h2>
        <p className="mt-1 text-muted">
          {pct === 100 ? "Flawless. You own this topic!" : passed ? "Nice work. You passed this quiz." : "Not yet. Review the lesson and try again. Mistakes are how you learn."}
        </p>
        {bestCombo >= 3 && <p className="mt-1 text-sm text-warn">🔥 Best streak: {bestCombo} in a row</p>}

        {!summary && !error && (
          <div className="mt-5">
            <button className={button("primary", "px-6")} onClick={() => finish()} disabled={saving}>
              {saving ? "Saving…" : "Save result & collect XP"}
            </button>
          </div>
        )}
        {error && (
          <p role="alert" className="mt-4 text-sm text-bad">
            {error} <button className="underline" onClick={() => finish()}>Retry</button>
          </p>
        )}

        {summary && (
          <div className="mx-auto mt-5 max-w-sm space-y-3 text-left" aria-live="polite">
            <div className="rounded-xl bg-brand-soft p-4 text-center">
              <div className="text-3xl font-bold text-brand">+{summary.xpGained} XP</div>
              <div className="text-sm text-muted">
                Level {summary.level} · {summary.title} · {summary.xp} XP total
              </div>
              {summary.leveledUp && <div className="mt-1 font-semibold text-good">⬆️ Level up!</div>}
            </div>
            {completed && <div className="rounded-xl bg-good-soft p-3 text-center font-medium text-good">✅ Chapter completed</div>}
            {summary.newBadges.map((b) => (
              <div key={b.id} className="flex items-center gap-3 rounded-xl border border-warn/40 bg-warn-soft p-3">
                <span className="text-3xl">{b.emoji}</span>
                <div>
                  <div className="font-semibold">New badge: {b.name}</div>
                  <div className="text-xs text-muted">{b.desc}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button className={button("secondary")} onClick={retry}>
            Try again
          </button>
          {summary && passed && nextHref && (
            <Link href={nextHref} className={button("primary")}>
              {nextLabel ?? "Next chapter →"}
            </Link>
          )}
          <Link href={backHref} className={button("secondary")}>
            Back to map
          </Link>
        </div>
      </Card>
    );
  }

  const ok = picked !== null && picked === q.answer_index;
  return (
    <div>
      <div className="mb-3 flex items-center justify-between text-sm">
        <span className="font-medium">
          {title ?? "Quiz"} · {i + 1}/{qs.length}
        </span>
        <span className={cx("rounded-full px-2.5 py-0.5 font-medium", combo >= 3 ? "bg-warn-soft text-warn" : "bg-surface-2 text-muted")}>🔥 {combo}</span>
      </div>
      <div className="mb-4 h-2 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuemin={0} aria-valuemax={qs.length} aria-valuenow={i}>
        <div className="h-full bg-brand transition-all" style={{ width: `${(i / qs.length) * 100}%` }} />
      </div>
      <Card>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <Badge tone={q.level === "basic" ? "good" : q.level === "advanced" ? "bad" : "warn"}>{q.level}</Badge>
          {q.chapter && <Badge>{q.chapter}</Badge>}
        </div>
        <p className="read whitespace-pre-line text-xl font-medium">{q.question}</p>
        <ul className="mt-4 space-y-2.5">
          {q.options.map((o, n) => {
            const right = picked !== null && n === q.answer_index;
            const wrong = picked === n && n !== q.answer_index;
            return (
              <li key={n}>
                <button
                  type="button"
                  disabled={picked !== null}
                  onClick={() => pick(n)}
                  className={cx(
                    "flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition",
                    right ? "border-good bg-good-soft" : wrong ? "border-bad bg-bad-soft" : "border-line hover:bg-surface-2 disabled:hover:bg-transparent",
                  )}
                >
                  <span className="bubble mt-0.5" data-state={right ? "right" : wrong ? "wrong" : undefined}>{L(n)}</span>
                  <span className="font-serif text-[17px] leading-relaxed">{o}</span>
                </button>
              </li>
            );
          })}
        </ul>
        {picked !== null && (
          <div className="mt-4 rounded-xl bg-surface-2 p-4" aria-live="polite">
            <p className={cx("font-semibold", ok ? "text-good" : "text-bad")}>{ok ? (combo >= 3 ? `✓ Correct! 🔥 ${combo} in a row` : "✓ Correct!") : `✗ Not quite. The answer is ${L(q.answer_index)}.`}</p>
            <Md className="mt-1 text-[15px] text-muted">{q.explanation}</Md>
            <button className="mt-2 text-sm font-medium text-brand hover:underline" onClick={() => guru.ask(`Explain this step by step like a teacher, from the basics: "${q.question}" Options: ${q.options.map((o, n) => `${L(n)}. ${o}`).join("; ")}. The correct answer is ${L(q.answer_index)}.`)}>
              ✨ I don&apos;t get it. Explain more
            </button>
          </div>
        )}
        <div className="mt-5 flex justify-end">
          {picked !== null && (
            <button className={button("primary")} onClick={next}>
              {i === qs.length - 1 ? "See result" : "Next →"}
            </button>
          )}
        </div>
      </Card>
    </div>
  );
}
