"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { Facets } from "@/lib/db";
import { cx } from "./ui";

const sel = "rounded-md border-2 border-line bg-surface px-3 py-2 text-base outline-none focus:border-brand min-w-0";
const MORE = ["exam", "topic", "difficulty", "year", "bookmarked", "source"];

/** Search and subject are always visible. The rest sit under "More filters". The URL is the source of truth. */
export function Filters({ facets, hide = [] }: { facets: Facets; hide?: string[] }) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const [q, setQ] = useState(sp.get("q") ?? "");
  useEffect(() => setQ(sp.get("q") ?? ""), [sp]);

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    next.delete("page");
    router.replace(`${path}?${next.toString()}`, { scroll: false });
  };
  const val = (k: string) => sp.get(k) ?? "";
  const topics = facets.topics.filter((t) => !val("subject") || t.subject === val("subject"));
  const anyActive = ["subject", "q", ...MORE].some((k) => sp.get(k));
  const moreActive = MORE.some((k) => sp.get(k));
  const show = (k: string) => !hide.includes(k);

  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-center gap-2">
        {show("q") && (
          <form
            className="min-w-0 flex-1 basis-56"
            onSubmit={(e) => {
              e.preventDefault();
              set({ q: q.trim() || null });
            }}
          >
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search questions" aria-label="Search questions" className={cx(sel, "w-full")} />
          </form>
        )}
        {show("subject") && (
          <select aria-label="Subject" className={sel} value={val("subject")} onChange={(e) => set({ subject: e.target.value || null, topic: null })}>
            <option value="">All subjects</option>
            {facets.subjects.map((x) => (
              <option key={x.value} value={x.value}>
                {x.value} ({x.count})
              </option>
            ))}
          </select>
        )}
        {anyActive && (
          <button type="button" className="px-1 text-sm font-semibold text-brand hover:underline" onClick={() => router.replace(path, { scroll: false })}>
            Clear
          </button>
        )}
      </div>

      <details className="mt-3" open={moreActive}>
        <summary className="cursor-pointer text-sm font-semibold text-muted hover:text-ink">More filters</summary>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {show("exam") && facets.exams.length > 0 && (
            <select aria-label="Exam" className={sel} value={val("exam")} onChange={(e) => set({ exam: e.target.value || null })}>
              <option value="">All exams</option>
              {facets.exams.map((x) => (
                <option key={x.value} value={x.value}>
                  {x.value} ({x.count})
                </option>
              ))}
            </select>
          )}
          {show("topic") && (
            <select aria-label="Topic" className={sel} value={val("topic")} onChange={(e) => set({ topic: e.target.value || null })}>
              <option value="">All topics</option>
              {topics.map((x) => (
                <option key={x.subject + x.value} value={x.value}>
                  {x.value} ({x.count})
                </option>
              ))}
            </select>
          )}
          {show("difficulty") && (
            <select aria-label="Difficulty" className={sel} value={val("difficulty")} onChange={(e) => set({ difficulty: e.target.value || null })}>
              <option value="">Any difficulty</option>
              {facets.difficulties.map((x) => (
                <option key={x.value} value={x.value}>
                  {x.value[0].toUpperCase() + x.value.slice(1)} ({x.count})
                </option>
              ))}
            </select>
          )}
          {show("year") && facets.years.length > 0 && (
            <select aria-label="Year" className={sel} value={val("year")} onChange={(e) => set({ year: e.target.value || null })}>
              <option value="">Any year</option>
              {facets.years.map((x) => (
                <option key={x.value} value={x.value}>
                  {x.value} ({x.count})
                </option>
              ))}
            </select>
          )}
          {show("source") && (
            <select aria-label="Where it came from" className={sel} value={val("source")} onChange={(e) => set({ source: e.target.value || null })}>
              <option value="">All sources</option>
              <option value="pdf">My PDFs</option>
              <option value="ai">Made by AI</option>
              <option value="web">Found on the web</option>
            </select>
          )}
          <label className="flex cursor-pointer items-center gap-2 text-sm text-muted">
            <input type="checkbox" checked={val("bookmarked") === "1"} onChange={(e) => set({ bookmarked: e.target.checked ? "1" : null })} className="accent-[var(--brand)]" />
            Only my bookmarks
          </label>
        </div>
      </details>
    </div>
  );
}
