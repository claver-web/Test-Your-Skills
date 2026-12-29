"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Every awake bubble inside follows the pointer with its eyes. Mouse only; touch and reduced motion get a straight look. */
export function Gaze({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    let frame = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        ref.current?.querySelectorAll<HTMLElement>(".bubble[data-state]").forEach((b) => {
          const r = b.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height / 3);
          const reach = Math.max(Math.hypot(dx, dy), 60);
          b.style.setProperty("--px", (dx / reach).toFixed(2));
          b.style.setProperty("--py", (dy / reach).toFixed(2));
        });
      });
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
    };
  }, []);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
