import type { CSSProperties } from "react";
import { cx } from "./ui";

export type BubbleState = "on" | "right" | "wrong" | "cast" | undefined;

const COLORS = ["#2f80ed", "#e8553d", "#ffb020", "#1f9d6b"];

/** Ink dots thrown out of a bubble. Parent must be positioned. */
export function Burst({ n = 14, reach = 4 }: { n?: number; reach?: number }) {
  return (
    <span aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className="burst" style={{ "--a": `${(i * 360) / n + (i % 3) * 9}deg`, "--r": `${reach * (0.7 + (i % 4) * 0.2)}rem`, "--c": COLORS[i % 4] } as CSSProperties} />
      ))}
    </span>
  );
}

/** One OMR bubble. Blank without a state; awake with one. See .bubble in globals.css. */
export function Bubble({ letter, state, size, i, burst, className }: { letter?: string; state?: BubbleState; size?: string; i?: number; burst?: boolean; className?: string }) {
  return (
    <span
      className={cx("bubble", state === "cast" && letter && `cast-${letter.toLowerCase()}`, className)}
      data-state={state}
      style={{ ...(size && { "--s": size }), ...(i !== undefined && { "--i": i }) } as CSSProperties}
    >
      {letter}
      {burst && <Burst />}
    </span>
  );
}

/** The four options, awake. */
export function Cast({ size = "4rem", className }: { size?: string; className?: string }) {
  return (
    <div className={cx("flex gap-2", className)} aria-hidden>
      {["A", "B", "C", "D"].map((l, i) => (
        <Bubble key={l} letter={l} state="cast" size={size} i={i * 2} />
      ))}
    </div>
  );
}

/** The timing marks down the side of an OMR sheet, used as progress: one mark per step. */
export function Marks({ total, done, label, className }: { total: number; done: number; label: string; className?: string }) {
  return (
    <div className={cx("flex h-2.5", total > 60 ? "gap-px" : "gap-1", className)} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={cx("flex-1 rounded-[3px] transition-colors duration-300", i < done ? "bg-omr" : "bg-line")} />
      ))}
    </div>
  );
}
