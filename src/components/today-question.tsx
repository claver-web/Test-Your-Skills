"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bubble } from "./bubble";
import { Gaze } from "./gaze";

export type Option = { title: string; body: string } & ({ href: string } | { session: object });

/** Home's opening move: today's plan is itself a multiple-choice question, and picking an option starts it. */
export function TodayQuestion({ question, options }: { question: string; options: Option[] }) {
  const router = useRouter();
  const [picked, setPicked] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function pick(i: number) {
    if (picked !== null) return;
    setPicked(i);
    setError("");
    const o = options[i];
    if ("href" in o) return router.push(o.href);
    try {
      const res = await fetch("/api/sessions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(o.session) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "Could not start. Please try again.");
      router.push(`/session/${j.id}`);
    } catch (e) {
      setPicked(null);
      setError(e instanceof TypeError ? "Could not reach the server. Check your connection and try again." : (e as Error).message);
    }
  }

  return (
    <Gaze className="rounded-[2rem] bg-panel p-5 text-white sm:p-8 lg:p-10">
      <h1 className="text-[2.5rem] font-extrabold leading-[1] sm:text-6xl">{question}</h1>
      <div className="mt-6 grid gap-3 sm:mt-8 md:grid-cols-2">
        {options.map((o, i) => {
          const l = String.fromCharCode(65 + i);
          return (
            <button
              key={o.title}
              type="button"
              onClick={() => pick(i)}
              disabled={picked !== null}
              data-fresh={picked === i || undefined}
              className="answer flex items-center gap-4 rounded-2xl !border-transparent p-3.5 text-left text-ink hover:!border-ink disabled:cursor-default sm:p-4"
            >
              <Bubble letter={l} state={picked === i ? "right" : "cast"} size="4.25rem" i={i * 2} burst={picked === i} />
              <span className="min-w-0">
                <span className="block font-display text-xl font-bold leading-tight sm:text-2xl">{o.title}</span>
                <span className="mt-0.5 line-clamp-2 block text-[15px] leading-snug text-muted">{o.body}</span>
              </span>
            </button>
          );
        })}
      </div>
      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-bad-soft px-4 py-3 text-bad">
          {error}
        </p>
      )}
    </Gaze>
  );
}
