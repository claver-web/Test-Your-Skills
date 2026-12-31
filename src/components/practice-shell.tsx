import Link from "next/link";
import type { ReactNode } from "react";
import { practiceFacets, getDB } from "@/lib/db";
import { computeStats } from "@/lib/stats";
import { Icon } from "./icon";
import { StartSession } from "./start-session";
import { cx } from "./ui";

const BAR = ["bg-[#3b9bff]", "bg-[#a76bff]", "bg-[#38cf8b]", "bg-[#ffb52e]"];
const session = (filters: object, title: string, pool = "all") => ({ filters, count: 10, mode: "practice", pool, negativeMarking: 0, title });

/**
 * The frame around practising: figures on top, subjects at the side, and the question or the set-up in the middle.
 * Call it as a function inside a scoped() page, not as <PracticeShell>: it reads the student's data, which is only there
 * while the page function runs.
 */
export function practiceShell({ exam, current, mistakes, children }: { exam?: string; current?: { subject: string; topic: string }; mistakes?: boolean; children: ReactNode }) {
  const db = getDB();
  const s = computeStats(db);
  const facets = practiceFacets(db);
  const wrong = s.wrongQuestionIds.length;
  const today = s.daily.at(-1)?.attempted ?? 0;
  const done = new Map(s.bySubject.map((x) => [x.key, x]));
  const tab = "inline-flex min-h-11 items-center gap-2 rounded-full px-5 font-semibold";
  const figures = [
    ["Streak", `${s.streakDays} ${s.streakDays === 1 ? "Day" : "Days"} 🔥`],
    ["Today", `${today} ${today === 1 ? "MCQ" : "MCQs"}`],
    ["Accuracy", `${s.accuracy}% 🎯`],
    ["Points", `${db.learn.xp.toLocaleString("en-IN")} XP`],
  ];

  return (
    <>
      <nav aria-label="You are here" className="mb-4 text-muted">
        <Link href="/" className="hover:text-ink">Home</Link> / {current ? <Link href="/practice" className="hover:text-ink">Practice</Link> : "Practice"}
        {current && ` / ${current.subject}`}
      </nav>
      <div className="mb-5 flex flex-wrap items-center gap-x-8 gap-y-4">
        <p className="relative pb-3 text-4xl font-bold sm:text-5xl" role={current ? undefined : "heading"} aria-level={current ? undefined : 1}>
          Smart Practice
          <svg viewBox="0 0 300 12" className="absolute bottom-0 left-0 w-full text-hi" fill="none" aria-hidden>
            <path d="M3 9C80 3 190 2 297 4" stroke="currentColor" strokeWidth="3.500" strokeLinecap="round" />
          </svg>
        </p>
        <div className="flex rounded-full border border-line bg-surface p-1">
          <Link href="/practice" aria-current={mistakes ? undefined : "page"} className={cx(tab, mistakes ? "text-muted hover:text-ink" : "bg-fill text-white")}>
            <Icon name="practice" size={20} /> Smart Practice
          </Link>
          {wrong ? (
            <StartSession session={session({}, "Fix my mistakes", "wrong")} className={cx(tab, mistakes ? "bg-fill text-white" : "text-muted hover:text-ink")}>
              <Icon name="history" size={20} /> Fix My Mistakes
            </StartSession>
          ) : (
            <span className={cx(tab, "text-muted opacity-60")} title="Questions you get wrong will wait for you here">
              <Icon name="history" size={20} /> Fix My Mistakes
            </span>
          )}
        </div>
      </div>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label="Exam" className="flex flex-wrap gap-2">
          {[{ value: "" }, ...facets.exams.slice(0, 6)].map((e) => {
            const on = (exam ?? "") === e.value && !current;
            return (
              <Link key={e.value} href={e.value ? `/practice?exam=${encodeURIComponent(e.value)}` : "/practice"} aria-current={on ? "true" : undefined} className={cx("rounded-full border px-5 py-2 font-medium", on ? "border-hi bg-hi/15 text-hi" : "border-line bg-surface hover:bg-surface-2")}>
                {e.value || "All Exams"}
              </Link>
            );
          })}
        </div>
        <dl className="flex flex-wrap gap-x-5 gap-y-1 rounded-2xl border border-line bg-surface px-5 py-2.5">
          {figures.map(([k, v]) => (
            <div key={k} className="flex gap-1.5">
              <dt className="text-muted">{k}:</dt>
              <dd className="font-bold">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)] xl:grid-cols-[22rem_minmax(0,1fr)]">
        <aside className="order-2 rounded-2xl bg-surface lg:order-1" aria-label="Subjects and topics">
          <h2 className="flex items-center gap-3 border-b border-line p-5 text-xl font-bold">
            <Icon name="trophy" size={26} className="text-hi" /> Subjects & Topics
          </h2>
          <div className="space-y-3 p-4">
            {facets.subjects.slice(0, 12).map((x, i) => {
              const d = done.get(x.value);
              const here = current?.subject === x.value;
              const topics = facets.topics.filter((t) => t.subject === x.value).sort((a, b) => b.count - a.count);
              const list = [...topics.filter((t) => here && t.value === current?.topic), ...topics.filter((t) => !(here && t.value === current?.topic))].slice(0, 7);
              return (
                <details key={x.value} open={here || (!current && i === 0)} className={cx("group rounded-xl border p-4", here ? "border-2 border-brand bg-brand-soft/60" : "border-line bg-[#13244f]/70")}>
                  <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                    <span className="flex items-center justify-between gap-2 text-lg font-semibold leading-snug">
                      {x.value} <Icon name="down" size={20} className="shrink-0 text-muted transition-transform group-open:rotate-180" />
                    </span>
                    <span className="block text-sm text-muted">
                      {x.value === "Reasoning" ? "New questions every time" : `${x.count.toLocaleString("en-IN")} MCQs`}
                      {d ? ` • ${d.attempted} answered` : ""}
                    </span>
                    <span className="mt-2 flex items-center gap-3">
                      <span className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
                        <span className={cx("block h-full rounded-full", BAR[i % 4])} style={{ width: `${d?.accuracy ?? 0}%` }} />
                      </span>
                      <span className="min-w-10 text-right text-sm font-semibold tabular-nums">{d ? `${Math.round(d.accuracy)}%` : "New"}</span>
                    </span>
                  </summary>
                  <ul className="mt-3 space-y-0.5 text-[15px]">
                    <li>
                      <StartSession session={session({ subjects: [x.value] }, x.value)} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left font-semibold text-brand hover:bg-surface-2">
                        <Icon name="play" size={16} /> Practise {x.value}
                      </StartSession>
                    </li>
                    {list.map((t) => {
                      const on = here && t.value === current?.topic;
                      return (
                        <li key={t.value}>
                          <StartSession session={session({ subject: x.value, topic: t.value }, t.value)} className={cx("flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-surface-2", on ? "font-bold" : "text-[#d3ddf7]")}>
                            <span>{on ? "● " : ""}{t.value}</span>
                            <span className="text-sm text-muted">{t.count}</span>
                          </StartSession>
                        </li>
                      );
                    })}
                  </ul>
                </details>
              );
            })}
            <div className="rounded-xl border border-[#5a4fc8] bg-[linear-gradient(120deg,#2a2468,#241a58)] p-4">
              <h3 className="text-lg font-bold">Fix My Mistakes</h3>
              <p className="text-sm text-[#c3cff0]">{wrong ? `${wrong} ${wrong === 1 ? "question" : "questions"} to try again` : "Nothing to fix right now"}</p>
              {wrong > 0 && (
                <StartSession session={session({}, "Fix my mistakes", "wrong")} className="mt-2 inline-flex items-center gap-2 font-semibold text-hi hover:underline">
                  Start Revision <Icon name="next" size={18} />
                </StartSession>
              )}
            </div>
          </div>
        </aside>
        <div className="order-1 min-w-0 lg:order-2">{children}</div>
      </div>
    </>
  );
}
