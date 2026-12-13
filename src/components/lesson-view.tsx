"use client";

import { useEffect, useMemo, useState } from "react";
import type { Lesson } from "@/lib/learn-types";
import { useGuru } from "./guru";
import { Md } from "./md";
import { QuizRunner } from "./quiz-runner";
import { Badge, Card, button, cx } from "./ui";

type Step =
  | { kind: "intro" }
  | { kind: "concept"; i: number }
  | { kind: "tricks" }
  | { kind: "example"; i: number }
  | { kind: "mistakes" }
  | { kind: "recap" }
  | { kind: "quiz" };

export function LessonView({
  chapterId,
  title,
  emoji,
  lesson,
  source,
  backHref,
  nextHref,
  nextLabel,
}: {
  chapterId: string;
  title: string;
  emoji: string;
  lesson: Lesson;
  source: "ai" | "builtin";
  backHref: string;
  nextHref?: string;
  nextLabel?: string;
}) {
  const guru = useGuru();
  const steps = useMemo<Step[]>(
    () => [
      { kind: "intro" },
      ...lesson.concepts.map((_, i) => ({ kind: "concept" as const, i })),
      ...(lesson.tricks.length ? [{ kind: "tricks" as const }] : []),
      ...lesson.examples.map((_, i) => ({ kind: "example" as const, i })),
      ...(lesson.mistakes.length ? [{ kind: "mistakes" as const }] : []),
      { kind: "recap" },
      { kind: "quiz" },
    ],
    [lesson],
  );
  const [n, setN] = useState(0);
  const [shown, setShown] = useState<Record<number, number>>({}); // example index → revealed step count
  const step = steps[n];

  useEffect(() => {
    fetch("/api/learn/start", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chapterId }) }).catch(() => {});
  }, [chapterId]);

  const label = (s: Step) =>
    s.kind === "intro" ? "Warm-up" : s.kind === "concept" ? `Concept ${s.i + 1} of ${lesson.concepts.length}` : s.kind === "tricks" ? "Shortcuts" : s.kind === "example" ? `Worked example ${s.i + 1} of ${lesson.examples.length}` : s.kind === "mistakes" ? "Avoid these traps" : s.kind === "recap" ? "Quick recap" : "Quiz time";

  const quiz = useMemo(
    () => lesson.quiz.map((q) => ({ chapterId, question: q.question, options: q.options, answer_index: q.answer_index, explanation: q.explanation, level: q.level })),
    [lesson, chapterId],
  );

  return (
    <div>
      <div className="mb-4">
        <div className="mb-2 flex items-center justify-between text-sm text-muted">
          <span>
            Step {n + 1} of {steps.length} · {label(step)}
          </span>
          {source === "builtin" && <Badge tone="good">Hand-written lesson</Badge>}
        </div>
        <div className="flex gap-1" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={n + 1}>
          {steps.map((_, i) => (
            <button key={i} onClick={() => setN(i)} aria-label={`Go to step ${i + 1}`} className={cx("h-2 flex-1 rounded-full transition", i <= n ? "bg-brand" : "bg-surface-2 hover:bg-line")} />
          ))}
        </div>
      </div>

      {step.kind === "quiz" ? (
        <QuizRunner questions={quiz} kind="chapter" backHref={backHref} nextHref={nextHref} nextLabel={nextLabel} title={title} />
      ) : (
        <Card className="p-6 sm:p-8">
          {step.kind === "intro" && (
            <>
              <div className="text-5xl" aria-hidden>
                {emoji}
              </div>
              <h2 className="mt-3 text-2xl font-semibold">{title}</h2>
              <p className="mt-3 text-lg leading-relaxed">{lesson.hook}</p>
              <h3 className="mb-2 mt-6 text-lg font-bold text-ink">By the end you will be able to</h3>
              <ul className="space-y-1.5">
                {lesson.objectives.map((o) => (
                  <li key={o} className="flex gap-2">
                    <span className="text-good">✓</span>
                    {o}
                  </li>
                ))}
              </ul>
            </>
          )}

          {step.kind === "concept" && (
            <>
              <Badge tone="brand">Concept {step.i + 1}</Badge>
              <h2 className="mt-2 text-2xl font-semibold">{lesson.concepts[step.i].title}</h2>
              <Md className="mt-3 text-[17px] leading-relaxed">{lesson.concepts[step.i].explanation}</Md>
              {lesson.concepts[step.i].formula && (
                <div className="mt-4 rounded-xl border-l-4 border-brand bg-brand-soft px-4 py-3">
                  <div className="text-xs font-semibold text-brand">Remember this</div>
                  <div className="mt-0.5 font-mono text-lg">{lesson.concepts[step.i].formula}</div>
                </div>
              )}
            </>
          )}

          {step.kind === "tricks" && (
            <>
              <h2 className="text-2xl font-semibold">⚡ Shortcuts that save time in the exam</h2>
              <ul className="mt-4 space-y-3">
                {lesson.tricks.map((t, i) => (
                  <li key={i} className="rounded-xl bg-warn-soft px-4 py-3 leading-relaxed">
                    <Md>{t}</Md>
                  </li>
                ))}
              </ul>
            </>
          )}

          {step.kind === "example" && (
            <ExampleBlock
              ex={lesson.examples[step.i]}
              revealed={shown[step.i] ?? 0}
              onReveal={() => setShown((s) => ({ ...s, [step.i]: (s[step.i] ?? 0) + 1 }))}
              onAll={() => setShown((s) => ({ ...s, [step.i]: lesson.examples[step.i].steps.length + 1 }))}
              onStuck={() => guru.ask(`I am learning "${title}". Explain this worked example slowly, step by step, as if I am a beginner: ${lesson.examples[step.i].question}`)}
            />
          )}

          {step.kind === "mistakes" && (
            <>
              <h2 className="text-2xl font-semibold">⚠️ Common traps</h2>
              <ul className="mt-4 space-y-3">
                {lesson.mistakes.map((m, i) => (
                  <li key={i} className="rounded-xl bg-bad-soft px-4 py-3 leading-relaxed">
                    <Md>{m}</Md>
                  </li>
                ))}
              </ul>
            </>
          )}

          {step.kind === "recap" && (
            <>
              <h2 className="text-2xl font-semibold">📌 Recap</h2>
              <ul className="mt-4 space-y-2">
                {lesson.recap.map((r, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-brand">▸</span>
                    {r}
                  </li>
                ))}
              </ul>
              {lesson.memory_aid && (
                <div className="mt-5 rounded-xl bg-surface-2 p-4">
                  <div className="text-xs font-semibold text-muted">🧠 Memory trick</div>
                  <p className="mt-1 text-lg">{lesson.memory_aid}</p>
                </div>
              )}
              <p className="mt-5 text-muted">Ready? A short quiz (basic → advanced) is next. You need 60% to complete the chapter.</p>
            </>
          )}
        </Card>
      )}

      {step.kind !== "quiz" && (
        <div className="mt-4 flex items-center justify-between">
          <button className={button("secondary")} onClick={() => setN((v) => Math.max(0, v - 1))} disabled={n === 0}>
            ← Back
          </button>
          <button className={button("ghost", "text-brand")} onClick={() => guru.ask(`I'm studying "${title}" (${label(step)}). I'm confused. Re-explain it in simpler words with one new example.`)}>
            ✨ I&apos;m stuck
          </button>
          <button className={button("primary")} onClick={() => setN((v) => Math.min(steps.length - 1, v + 1))}>
            {steps[n + 1]?.kind === "quiz" ? "Take the quiz →" : "Next →"}
          </button>
        </div>
      )}
    </div>
  );
}

function ExampleBlock({ ex, revealed, onReveal, onAll, onStuck }: { ex: Lesson["examples"][number]; revealed: number; onReveal: () => void; onAll: () => void; onStuck: () => void }) {
  const total = ex.steps.length;
  const showAnswer = revealed > total;
  return (
    <>
      <Badge tone="brand">Worked example</Badge>
      <h2 className="mt-2 whitespace-pre-line text-xl font-semibold leading-snug">{ex.question}</h2>
      <p className="mt-2 text-sm text-muted">Try it in your head or on paper first, then reveal one step at a time.</p>
      <ol className="mt-4 space-y-2.5">
        {ex.steps.slice(0, Math.min(revealed, total)).map((s, i) => (
          <li key={i} className="flex gap-3 rounded-xl bg-surface-2 px-4 py-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand text-xs font-semibold text-brand-fg">{i + 1}</span>
            <Md className="leading-relaxed">{s}</Md>
          </li>
        ))}
      </ol>
      {showAnswer && (
        <div className="mt-3 rounded-xl border border-good bg-good-soft px-4 py-3">
          <span className="text-sm font-semibold text-good">Answer: </span>
          <span className="text-lg font-semibold">{ex.answer}</span>
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {!showAnswer && (
          <button className={button("primary")} onClick={onReveal}>
            {revealed < total ? (revealed === 0 ? "Show step 1" : `Show step ${revealed + 1}`) : "Show answer"}
          </button>
        )}
        {!showAnswer && revealed < total && (
          <button className={button("ghost")} onClick={onAll}>
            Show everything
          </button>
        )}
        <button className={button("ghost", "text-brand")} onClick={onStuck}>
          ✨ Explain slowly
        </button>
      </div>
    </>
  );
}
