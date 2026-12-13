import { scoped } from "@/lib/user";
import Link from "next/link";
import { BarList, BubbleRow, Empty, Stat, button, fmtDate } from "@/components/ui";
import { hasApiKey } from "@/lib/ai";
import { getDB, getFacets } from "@/lib/db";
import { computeStats } from "@/lib/stats";

export const dynamic = "force-dynamic";

function Dashboard() {
  const db = getDB();
  const s = computeStats(db);
  const facets = getFacets(db);
  const resumable = db.sessions.filter((x) => !x.finishedAt).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  const practisedDays = s.daily.filter((d) => d.attempted > 0).length;

  return (
    <>
      <header className="mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div className="min-w-0">
          <h1 className="text-4xl font-extrabold leading-[1.05] sm:text-5xl">
            {s.streakDays > 0 ? `${s.streakDays}-day streak` : s.attempted ? "Pick up where you stopped" : "Start your first sheet"}
          </h1>
          <p className="mt-3 max-w-xl text-[15px] text-muted">
            {s.attempted
              ? `You practised on ${practisedDays} of the last 14 days. Each filled bubble is a day you showed up.`
              : "Upload a PDF of MCQs, then practise by subject, topic and year. Your progress shows up here."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/practice" className={button("primary", "px-6 py-2.5")}>
            Start practising
          </Link>
        </div>
      </header>

      {!hasApiKey() && (
        <div className="mb-8 rounded-lg border border-warn/40 bg-warn-soft p-4 text-sm" role="status">
          <strong>AI features are off.</strong> Add <code>GEMINI_API_KEY</code> (or <code>ANTHROPIC_API_KEY</code>) to <code>.env.local</code> and restart to turn on smart PDF reading, the Guru mentor and the web PYQ agent.
        </div>
      )}

      {s.totalQuestions === 0 ? (
        <Empty title="Your question bank is empty" body="Upload a PDF of MCQs, such as a question paper, a mock test or a topic-wise set. Each question is sorted by exam, subject, topic, difficulty and year." href="/upload" cta="Upload a PDF" />
      ) : (
        <div className="space-y-12">
          <section aria-label="Last 14 days">
            <BubbleRow data={s.daily} />
          </section>

          {resumable && (
            <Link href={`/session/${resumable.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-ink px-5 py-4 hover:bg-surface">
              <div className="min-w-0">
                <div className="text-sm text-muted">Unfinished {resumable.mode === "test" ? "test" : "practice"}</div>
                <div className="truncate text-lg font-bold">{resumable.title}</div>
              </div>
              <span className={button("primary")}>Resume</span>
            </Link>
          )}

          <section className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4" aria-label="Totals">
            <Stat label="Questions in your bank" value={s.totalQuestions} hint={`${facets.subjects.length} subjects, ${facets.topics.length} topics`} />
            <Stat label="Accuracy" value={s.attempted ? `${s.accuracy}%` : "–"} hint={`${s.attempted} answered`} />
            <Stat label="Current streak" value={`${s.streakDays} ${s.streakDays === 1 ? "day" : "days"}`} />
            <Stat label="Not tried yet" value={s.unattempted} hint="questions" />
          </section>

          <div className="grid gap-x-12 gap-y-12 lg:grid-cols-2">
            <section>
              <div className="mb-4 flex items-baseline justify-between gap-3">
                <h2 className="text-xl font-bold">Where to focus</h2>
                <Link href="/performance" className="text-sm font-semibold text-brand hover:underline">
                  Full analytics
                </Link>
              </div>
              <BarList
                rows={s.weakTopics.slice(0, 5).map((t) => ({ key: t.key, accuracy: t.accuracy, attempted: t.attempted, sub: t.subject }))}
                emptyText={s.attempted ? "No weak topics right now. Keep going." : "Answer a few questions and your weakest topics will appear here."}
                href={(k) => `/practice?topic=${encodeURIComponent(k)}`}
              />
            </section>

            <section>
              <div className="mb-4 flex items-baseline justify-between gap-3">
                <h2 className="text-xl font-bold">Recent sessions</h2>
              </div>
              {s.recentSessions.length === 0 ? (
                <p className="text-sm text-muted">Nothing yet. Start a practice set and it will be listed here.</p>
              ) : (
                <ul className="divide-y divide-line border-y border-line">
                  {s.recentSessions.slice(0, 5).map((x) => (
                    <li key={x.id}>
                      <Link href={`/session/${x.id}`} className="flex items-center justify-between gap-3 py-3 hover:text-brand">
                        <span className="min-w-0">
                          <span className="block truncate font-semibold">{x.title}</span>
                          <span className="text-xs text-muted">
                            {x.mode === "test" ? "Test" : "Practice"} on {fmtDate(x.at)}
                          </span>
                        </span>
                        <span className="shrink-0 text-sm font-semibold tabular-nums">{x.finished ? `${x.score} of ${x.total}` : "In progress"}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <section>
            <div className="mb-4 flex items-baseline justify-between gap-3">
              <h2 className="text-xl font-bold">Your subjects</h2>
              <Link href="/library" className="text-sm font-semibold text-brand hover:underline">
                Open question bank
              </Link>
            </div>
            <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
              {facets.subjects.map((x) => {
                const perf = s.bySubject.find((b) => b.key === x.value);
                return (
                  <li key={x.value} className="border-t border-line">
                    <Link href={`/practice?subject=${encodeURIComponent(x.value)}`} className="group flex items-baseline justify-between gap-3 py-3">
                      <span className="font-semibold group-hover:text-brand">{x.value}</span>
                      <span className="shrink-0 text-xs tabular-nums text-muted">
                        {x.count} questions{perf ? `, ${perf.accuracy}% right` : ""}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      )}
    </>
  );
}

export default scoped(Dashboard);
