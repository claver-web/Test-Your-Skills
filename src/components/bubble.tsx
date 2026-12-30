import type { CSSProperties } from "react";
import { cx } from "./ui";

export type BubbleState = "on" | "right" | "wrong" | undefined;

const COLORS = ["#45a1ff", "#ffc53d", "#34d987", "#a855f7"];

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

/** An answer letter in a circle. See .bubble in globals.css. */
export function Bubble({ letter, state, size, i, burst, className }: { letter?: string; state?: BubbleState; size?: string; i?: number; burst?: boolean; className?: string }) {
  return (
    <span
      className={cx("bubble", className)}
      data-state={state}
      style={{ ...(size && { "--s": size }), ...(i !== undefined && { "--i": i }) } as CSSProperties}
    >
      {letter}
      {burst && <Burst />}
    </span>
  );
}

/** Progress, one mark per step. */
export function Marks({ total, done, label, className }: { total: number; done: number; label: string; className?: string }) {
  return (
    <div className={cx("flex h-2.5", total > 60 ? "gap-px" : "gap-1", className)} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={cx("flex-1 rounded-[3px] transition-colors duration-300", i < done ? "bg-omr" : "bg-surface-2")} />
      ))}
    </div>
  );
}
