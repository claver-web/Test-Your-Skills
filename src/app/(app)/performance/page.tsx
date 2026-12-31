import { scoped } from "@/lib/user";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icon";
import { PrintButton } from "@/components/page-tools";
import { PageTop } from "@/components/site-sections";
import { StartSession } from "@/components/start-session";
import { TrendChart } from "@/components/trend-chart";
import { BarList, Card, Empty, button, cx, fmtDate, fmtTime } from "@/components/ui";
import { LearnPerformance } from "@/components/learn-performance";
import { RANGES, analytics, type Range } from "@/lib/analytics";

export const dynamic = "force-dynamic";
export const metadata = { title: "Analytics" };

const TOP = { badge: "Every answer you give is counted here", title: ["Performance", "Analytics"] as [string, string], text: "See how your scores are moving, which subjects are strong, and which topics cost you marks." };

function Tile({ value, label, note, icon, look }: { value: string; label: string; note: ReactNode; icon: IconName; look: string }) {
  return (
    <li className={cx("relative overflow-hidden rounded-2xl border-2 p-6", look)}>
      <Icon name={icon} size={84} className="absolute -right-1 top-6 opacity-60" />
      <p className="text-3xl font-bold leading-tight">{value}</p>
      <p className="text-lg text-[#d3ddf7]">{label}</p>
      <div className="mt-3 text-[15px] font-medium">{note}</div>
    </li>
  );
}

function PerformancePage({ sp }: { sp: Record<string, string | undefined> }) {
  const range: Range = sp.range && sp.range in RANGES ? (sp.range as Range) : "30";
  const view = sp.view === "days" ? "days" : "tests";
  const a = analytics({ exam: sp.exam, range, view });
  const s = a.stats;

  if (!a.everAttempted) {
    return (
      <>
        <PageTop {...TOP} />
        <Empty title="No answers yet" body="Answer a few questions and your analytics will show up here." href="/practice" cta="Start practising" />
        <div className="mt-5 grid gap-5 lg:grid-cols-2">{LearnPerformance()}</div>
      </>
    );
  }

  const to = (next: Record<string, string>) => `/performance?${new URLSearchParams(Object.entries({ exam: sp.exam ?? "", range, view, ...next }).filter(([, v]) => v))}`;
  const select = "min-h-11 cursor-pointer rounded-xl border border-line bg-surface px-3 font-medium";
  return (
    <>
      <PageTop {...TOP}>
        <form className="no-print flex flex-wrap gap-3">
          <input type="hidden" name="view" value={view} />
          <select name="exam" defaultValue={sp.exam ?? ""} aria-label="Exam" className={select}>
            <option value="">All exams</option>
            {a.exams.map((e) => (
              <option key={e}>{e}</option>
            ))}
          </select>
          <select name="range" defaultValue={range} aria-label="Time" className={select}>
            {Object.entries(RANGES).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <button className={button("primary", "min-h-11")}>Show</button>
        </form>
        <PrintButton>Export Report</PrintButton>
      </PageTop>

      <ul className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Tile look="border-[#2f8fe0] bg-[linear-gradient(120deg,#0d3a6b,#0b2350)]" icon="target" value={`${s.accuracy}% Accuracy`} label={`${s.correct} of ${s.attempted} right`} note={a.change === null ? <span className="text-[#c3cff0]">{fmtTime(s.avgTime)} per question</span> : <span className={cx("rounded-full px-3 py-0.5", a.change >= 0 ? "bg-good-soft text-good" : "bg-bad-soft text-bad")}>{a.change >= 0 ? "▲ +" : "▼ "}{a.change}% vs last week</span>} />
        <Tile look="border-[#4a5fe0] bg-[linear-gradient(120deg,#1b2a78,#141d56)]" icon="list" value={`${a.tests} ${a.tests === 1 ? "Test" : "Tests"} Taken`} label={`${a.mocks} mock, ${a.tests - a.mocks} topic`} note={<span className="text-[#c3cff0]">{a.testsThisWeek} this week</span>} />
        <Tile look="border-[#c79a2e] bg-[linear-gradient(120deg,#4a3f22,#2c2838)]" icon="medal" value={`${s.attempted.toLocaleString("en-IN")} Answered`} label="Questions practised" note={<span className="text-hi">{s.wrongQuestionIds.length} still to fix</span>} />
        <Tile look="border-[#e07a35] bg-[linear-gradient(120deg,#5a2f22,#33203a)]" icon="flame" value={`${a.streak}-Day Streak`} label="Practising every day" note={<span className="text-[#ffd0ad]">Longest: {a.longest} {a.longest === 1 ? "day" : "days"}</span>} />
      </ul>

      <div className="mb-6 grid gap-5 lg:grid-cols-[1.7fr_1fr]">
        <Card>
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">Score Progress Over Time</h2>
              <p className="text-muted">{view === "tests" ? "Marks in each test" : "Right answers each day"}, {RANGES[range].toLowerCase()}</p>
            </div>
            <div className="no-print flex rounded-xl border border-line p-1">
              {([["tests", "Tests"], ["days", "Daily accuracy"]] as const).map(([v, l]) => (
                <Link key={v} href={to({ view: v })} scroll={false} aria-current={v === view ? "true" : undefined} className={cx("rounded-lg px-4 py-1.5 font-medium", v === view ? "bg-surface-2 text-ink" : "text-muted hover:text-ink")}>
                  {l}
                </Link>
              ))}
            </div>
          </div>
          {a.points.length ? <TrendChart key={view + range + sp.exam} points={a.points} label={view === "tests" ? "Test scores over time" : "Daily accuracy over time"} /> : <p className="py-16 text-center text-muted">{view === "tests" ? "No finished tests in this time. Take a mock test to see your scores here." : "No answers in this time."}</p>}
        </Card>
        <Card>
          <h2 className="text-xl font-bold">Subject-wise Performance</h2>
          <p className="mb-5 text-muted">Accuracy in each subject</p>
          {s.bySubject.length ? (
            <ul className="space-y-4">
              {s.bySubject.slice(0, 8).map((x) => (
                <li key={x.key}>
                  <Link href={`/practice?subject=${encodeURIComponent(x.key)}`} className="block rounded-lg hover:opacity-80">
                    <span className="mb-1.5 flex items-center justify-between gap-3">
                      <span className="font-medium">{x.key}</span>
                      <span className="flex items-center gap-2">
                        {x.attempted >= 5 && x.accuracy < 60 && <span className="rounded-full bg-warn-soft px-2.5 text-sm font-semibold text-warn">Needs focus</span>}
                        <b className="tabular-nums">{Math.round(x.accuracy)}%</b>
                      </span>
                    </span>
                    <span className="block h-2.5 overflow-hidden rounded-full bg-surface-2">
                      <span className="grow-x block h-full rounded-full bg-[#3b82ff]" style={{ width: `${Math.max(2, x.accuracy)}%` }} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">No answers in this time.</p>
          )}
        </Card>
      </div>

      <Card className="mb-6">
        <h2 className="flex items-center gap-3 text-xl font-bold">
          <Icon name="warn" size={28} className="text-hi" /> Weak Topics to Revise
        </h2>
        <p className="mb-4 text-muted">Topics below 60% after at least 3 answers.</p>
        {s.weakTopics.length ? (
          <ul className="divide-y divide-line">
            {s.weakTopics.map((t) => (
              <li key={t.subject + t.key} className="grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-1 py-3 md:grid-cols-[1.6fr_1.2fr_.8fr_.7fr_1fr_auto]">
                <b className="text-lg leading-snug">{t.key}</b>
                <span className="col-start-1 text-muted md:col-start-auto">{t.subject}</span>
                <span className="col-start-1 md:col-start-auto">Accuracy: {Math.round(t.accuracy)}%</span>
                <span className="col-start-1 md:col-start-auto">{t.attempted - t.correct} wrong</span>
                <span className="col-start-1 md:col-start-auto">
                  <span className={cx("rounded-full px-3 py-0.5 text-sm font-semibold", t.accuracy < 40 ? "bg-bad-soft text-bad" : "bg-warn-soft text-warn")}>{t.accuracy < 40 ? "Low accuracy" : "Needs practice"}</span>
                </span>
                <span className="no-print col-start-2 row-start-1 md:col-start-auto md:row-start-auto">
                  <StartSession session={{ filters: { subject: t.subject, topic: t.key }, count: 10, mode: "practice", pool: "all", title: t.key }} className={button("primary")}>
                    Fix Now <Icon name="next" size={18} />
                  </StartSession>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted">No weak topics here. Keep answering and any that appear will be listed.</p>
        )}
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-xl font-bold">By difficulty</h2>
          <BarList rows={["basic", "intermediate", "advanced"].map((d) => s.byDifficulty.find((x) => x.key === d)).filter((x): x is NonNullable<typeof x> => !!x)} />
          {s.byExam.length > 0 && (
            <>
              <h2 className="mb-4 mt-8 text-xl font-bold">By exam</h2>
              <BarList rows={s.byExam} />
            </>
          )}
        </Card>

        {s.byYear.length > 0 && (
          <Card>
            <h2 className="mb-4 text-xl font-bold">By previous-year paper</h2>
            <BarList rows={s.byYear} href={(k) => `/practice?year=${k}`} />
          </Card>
        )}

        <Card>
          <h2 className="mb-4 text-xl font-bold">All topics</h2>
          <div className="max-h-96 overflow-y-auto pr-1">
            <BarList rows={s.byTopic.map((t) => ({ key: t.key, accuracy: t.accuracy, attempted: t.attempted, sub: t.subject }))} href={(topic) => `/practice?topic=${encodeURIComponent(topic)}`} />
          </div>
        </Card>

        {LearnPerformance()}

        <Card className="lg:col-span-2">
          <h2 className="mb-4 text-xl font-bold">Recent sessions</h2>
          {s.recentSessions.length === 0 ? (
            <p className="text-sm text-muted">None yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {s.recentSessions.map((x) => (
                <li key={x.id}>
                  <Link href={`/session/${x.id}`} className="flex items-center justify-between gap-3 py-2.5 hover:text-brand">
                    <span className="min-w-0 truncate">
                      <span className="font-medium">{x.title}</span> <span className="text-xs text-muted">{x.mode === "test" ? "Test" : "Practice"}, {fmtDate(x.at)}</span>
                    </span>
                    <span className="shrink-0 text-sm tabular-nums text-muted">{x.finished ? `${x.score} / ${x.total}` : "In progress"}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}

export default scoped(async ({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) => PerformancePage({ sp: await searchParams }));
