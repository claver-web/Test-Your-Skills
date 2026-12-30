"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon, type IconName } from "./icon";
import { cx } from "./ui";

export type Option = { title: string; body: string; icon: IconName; tone: "blue" | "orange" | "violet" | "green" } & ({ href: string } | { session: object });

/** Home's main choice. Picking a card starts it. */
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
    <section className="rounded-[1.75rem] border border-[#4a5fd6] bg-panel p-4 sm:p-6" aria-labelledby="today">
      <div className="mb-5 flex items-center gap-4 px-1">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/target.webp" alt="" width={56} height={56} />
        <div>
          <h2 id="today" className="text-2xl font-bold sm:text-3xl">
            {question}
          </h2>
          <p className="text-[#d3ddf7]">Choose one to continue your preparation</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {options.map((o, i) => (
          <button
            key={o.title}
            type="button"
            onClick={() => pick(i)}
            disabled={picked !== null}
            className={cx("group flex flex-col rounded-2xl border border-white/12 bg-[#091642]/70 p-4 text-left transition hover:border-white/40 hover:bg-[#091642]", picked !== null && picked !== i && "opacity-60")}
          >
            <span className="mb-3 flex w-full items-start justify-between">
              <span className={cx("grid h-14 w-14 place-items-center rounded-full", `badge-${o.tone}`)}>
                <Icon name={o.icon} size={28} />
              </span>
              <span className={cx("grid h-8 w-8 place-items-center rounded-full bg-[#7c8cff]/30 transition group-hover:bg-fill", picked === i && "animate-pulse bg-fill")}>
                <Icon name="next" size={18} />
              </span>
            </span>
            <span className="block text-lg font-bold leading-snug">{o.title}</span>
            <span className="mt-0.5 line-clamp-3 block text-sm leading-snug text-[#c3cff0]">{o.body}</span>
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-bad-soft px-4 py-3 text-bad">
          {error}
        </p>
      )}
    </section>
  );
}
