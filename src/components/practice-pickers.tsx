"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "./ui";

/** A dropdown that lets you tick one subject, several, or leave it on all. */
export function SubjectPicker({ subjects, total, value, onChange }: { subjects: { value: string; count: number }[]; total: number; value: string[]; onChange: (v: string[]) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && (setOpen(false), trigger.current?.focus());
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const label = !value.length ? "All subjects" : value.length <= 2 ? value.join(", ") : `${value.length} subjects`;
  const row = "flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-base hover:bg-surface-2";
  return (
    <div ref={ref} className="relative">
      <span id="subjects-label" className="mb-1.5 block font-semibold">
        Subjects
      </span>
      <button ref={trigger} type="button" id="subjects-value" aria-labelledby="subjects-label subjects-value" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="flex h-12 w-full items-center justify-between gap-3 rounded-md border-2 border-line bg-surface px-4 text-left text-base font-semibold hover:border-brand">
        <span className="truncate">{label}</span>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={cx("shrink-0 text-muted transition-transform", open && "rotate-180")} aria-hidden>
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div className="pop-in absolute inset-x-0 top-full z-20 mt-2 origin-top rounded-xl border-2 border-line bg-surface p-2 shadow-xl">
          <div role="group" aria-labelledby="subjects-label" className="max-h-72 overflow-y-auto">
            <label className={row}>
              <input type="checkbox" className="h-5 w-5 accent-[var(--brand)]" checked={!value.length} onChange={() => onChange([])} />
              <span className="flex-1 font-semibold">All subjects</span>
              <span className="text-sm tabular-nums text-muted">{total}</span>
            </label>
            {subjects.map((s) => (
              <label key={s.value} className={row}>
                <input type="checkbox" className="h-5 w-5 accent-[var(--brand)]" checked={value.includes(s.value)} onChange={(e) => onChange(e.target.checked ? [...value, s.value] : value.filter((v) => v !== s.value))} />
                <span className="flex-1">{s.value}</span>
                <span className="text-sm tabular-nums text-muted">{s.count}</span>
              </label>
            ))}
          </div>
          <button type="button" onClick={() => (setOpen(false), trigger.current?.focus())} className="mt-2 w-full rounded-lg bg-brand py-2 font-bold text-brand-fg">
            Done
          </button>
        </div>
      )}
    </div>
  );
}

/** Type a number of questions, or nudge it five at a time. */
export function CountPicker({ value, max, onChange }: { value: number; max: number; onChange: (n: number) => void }) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  const clamp = (n: number) => Math.max(1, Math.min(max, Math.round(n) || 1));
  const commit = () => {
    const n = clamp(Number(text) || value); // left empty: keep the last number
    setText(String(n));
    onChange(n);
  };
  const step = "grid w-12 shrink-0 place-items-center text-2xl font-bold text-brand hover:bg-surface-2 disabled:opacity-40";
  return (
    <div>
      <label htmlFor="question-count" className="mb-1.5 block font-semibold">
        How many questions
      </label>
      <div className="flex h-12 overflow-hidden rounded-md border-2 border-line bg-surface focus-within:border-brand">
        <button type="button" className={step} aria-label="Five fewer" disabled={value <= 1} onClick={() => onChange(clamp(value % 5 ? Math.floor(value / 5) * 5 : value - 5))}>
          −
        </button>
        <input
          id="question-count"
          inputMode="numeric"
          value={text}
          onChange={(e) => {
            const t = e.target.value.replace(/\D/g, "").slice(0, 3);
            setText(t);
            if (Number(t) >= 1 && Number(t) <= max) onChange(Number(t));
          }}
          onBlur={commit}
          onKeyDown={(e) => e.key === "Enter" && commit()}
          className="min-w-0 flex-1 bg-transparent text-center font-display text-2xl font-bold tabular-nums outline-none"
        />
        <button type="button" className={step} aria-label="Five more" disabled={value >= max} onClick={() => onChange(clamp(Math.floor(value / 5) * 5 + 5))}>
          +
        </button>
      </div>
      <p className="mt-1.5 text-sm text-muted">Any number from 1 to {max}.</p>
    </div>
  );
}
