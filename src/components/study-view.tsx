"use client";

import { useCallback, useEffect, useState } from "react";
import { QuestionList } from "./question-list";
import { QuestionMeta, type CardQuestion } from "./question-card";
import { Bubble } from "./bubble";
import { useGuru } from "./guru";
import { QuestionText } from "./question-text";
import { button, cx } from "./ui";

const L = (i: number) => String.fromCharCode(65 + i);

export function StudyView({ items, startIndex }: { items: CardQuestion[]; startIndex: number }) {
  const [mode, setMode] = useState<"read" | "flash">("read");
  const [answers, setAnswers] = useState(true);
  const [large, setLarge] = useState(false);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem("study-prefs") || "{}");
      if (s.mode) setMode(s.mode);
      if (typeof s.answers === "boolean") setAnswers(s.answers);
      if (typeof s.large === "boolean") setLarge(s.large);
    } catch {}
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem("study-prefs", JSON.stringify({ mode, answers, large }));
    } catch {}
  }, [mode, answers, large]);

  const seg = (active: boolean) => cx("rounded-full px-4 py-1.5 text-[15px] font-semibold", active ? "bg-fill text-brand-fg" : "hover:bg-surface");

  return (
    <div>
      <div className="sticky top-0 z-20 -mx-1 mb-4 flex flex-wrap items-center gap-3 rounded-3xl border-2 border-line bg-surface p-2">
        <div className="flex rounded-full bg-surface-2 p-1" role="group" aria-label="View mode">
          <button className={seg(mode === "read")} onClick={() => setMode("read")}>
            Read
          </button>
          <button className={seg(mode === "flash")} onClick={() => setMode("flash")}>
            Flashcards
          </button>
        </div>
        {mode === "read" && (
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" checked={answers} onChange={(e) => setAnswers(e.target.checked)} className="accent-[var(--fill)]" />
            Show answers
          </label>
        )}
        <div className="ml-auto flex items-center gap-1" role="group" aria-label="Text size">
          <button className={button("secondary", "px-2.5 py-1")} onClick={() => setLarge(false)} aria-pressed={!large} aria-label="Normal text">
            A
          </button>
          <button className={button("secondary", "px-2.5 py-1 text-base")} onClick={() => setLarge(true)} aria-pressed={large} aria-label="Large text">
            A+
          </button>
        </div>
      </div>

      {mode === "read" ? <QuestionList items={items} startIndex={startIndex} revealAll={answers} large={large} /> : <Flashcards items={items} large={large} />}
    </div>
  );
}

function Flashcards({ items, large }: { items: CardQuestion[]; large: boolean }) {
  const guru = useGuru();
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const q = items[i];

  const go = useCallback(
    (d: number) => {
      setI((v) => Math.min(items.length - 1, Math.max(0, v + d)));
      setFlip(false);
    },
    [items.length],
  );
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.matches?.("input,textarea,select")) return;
      if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === " " || e.key === "Enter") {
        if ((e.target as HTMLElement)?.tagName === "BUTTON") return;
        e.preventDefault();
        setFlip((f) => !f);
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [go]);

  if (!q) return null;
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm text-muted">
        <span>
          Card {i + 1} of {items.length}
        </span>
        <span className="hidden sm:inline">Arrow keys move, Space flips</span>
      </div>
      <div key={`${i}-${flip}`} className="turn-in min-h-[320px] cursor-pointer rounded-[2rem] border-2 border-line bg-surface p-6 sm:p-8" onClick={() => setFlip((f) => !f)} role="button" tabIndex={0} aria-label="Flip card">
        <QuestionMeta q={q} />
        {!flip ? (
          <div className="mt-5">
            <p className={cx("read whitespace-pre-line font-medium", large ? "text-2xl" : "text-xl")}><QuestionText text={q.text} /></p>
            <ul className={cx("mt-5 space-y-2", large ? "text-lg" : "text-base")}>
              {q.options.map((o, k) => (
                <li key={k} className="flex gap-3">
                  <Bubble letter={L(k)} />
                  {o}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-muted">Think of the answer, then tap to reveal.</p>
          </div>
        ) : (
          <div className="mt-5">
            <Bubble letter={L(q.answerIndex)} state="right" size="4rem" />
            <p className={cx("mt-1 font-semibold", large ? "text-2xl" : "text-xl")}>
              {L(q.answerIndex)}. {q.options[q.answerIndex]}
            </p>
            {q.explanation && <p className={cx("mt-4 whitespace-pre-line leading-relaxed text-muted", large ? "text-lg" : "text-base")}>{q.explanation}</p>}
            {!q.answerFromSource && <p className="mt-3 text-xs text-warn">AI-derived or web-collected answer: verify important ones.</p>}
          </div>
        )}
      </div>
      <div className="mt-4 flex items-center justify-between gap-2">
        <button className={button("secondary")} onClick={() => go(-1)} disabled={i === 0}>
          Previous
        </button>
        <button className={button("ghost", "text-brand")} onClick={() => guru.ask("Explain this question simply and give me a trick to remember it.", { questionId: q.id })}>
          Explain with Guru
        </button>
        <button className={button("primary")} onClick={() => go(1)} disabled={i === items.length - 1}>
          Next
        </button>
      </div>
    </div>
  );
}
