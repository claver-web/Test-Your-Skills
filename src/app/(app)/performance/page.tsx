import { scoped } from "@/lib/user";
import Link from "next/link";
import { BarList, Card, DailyChart, Empty, PageHeader, Stat, button, fmtDate, fmtTime } from "@/components/ui";
import { LearnPerformance } from "@/components/learn-performance";
import { getDB } from "@/lib/db";
import { computeStats } from "@/lib/stats";

export const dynamic = "force-dynamic";
export const metadata = { title: "Progress" };

function PerformancePage() {
  const s = computeStats(getDB());

  if (!s.attempted) {
    return (
      <>
        <PageHeader title="Progress" subtitle="Accuracy, speed and weak areas, tracked by subject, topic, difficulty, exam and year." />
        <Empty title="No attempts yet" body="Answer a few questions and your analytics will show up here." href="/practice" cta="Start practising" />
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          {LearnPerformance()}
        </div>
      </>
    );
  }

  const topicHref = (topic: string) => `/practice?topic=${encodeURIComponent(topic)}`;

  return (
    <>
      <PageHeader
        title="Progress"
        subtitle="Where you are strong, where you lose marks, and how fast you answer."
        actions={
          s.weakTopics.length > 0 ? (
            <Link href="/practice" className={button("primary")}>
              Drill weak topics
            </Link>
          ) : undefined
        }
      />

      <div className="mb-10 grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-5">
        <Stat label="Accuracy" value={`${s.accuracy}%`} hint={`${s.correct} of ${s.attempted} correct`} />
        <Stat label="Attempted" value={s.attempted} hint={`${s.unattempted} never tried`} />
        <Stat label="Avg time" value={fmtTime(s.avgTime)} hint="per question" />
        <Stat label="Streak" value={`${s.streakDays} day${s.streakDays === 1 ? "" : "s"}`} />
        <Stat label="Tests taken" value={s.testsTaken} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-xl font-bold">Last 14 days</h2>
          <DailyChart data={s.daily} />
        </Card>

        <Card>
          <h2 className="mb-1 text-xl font-bold">Weak topics</h2>
          <p className="mb-4 text-xs text-muted">Below 60% accuracy with at least 3 attempts. Tap to practise.</p>
          <BarList rows={s.weakTopics.map((t) => ({ key: t.key, accuracy: t.accuracy, attempted: t.attempted, sub: t.subject }))} emptyText="No weak topics yet. Nice! Keep attempting more questions." href={topicHref} />
        </Card>

        <Card>
          <h2 className="mb-4 text-xl font-bold">By subject</h2>
          <BarList rows={s.bySubject} href={(k) => `/practice?subject=${encodeURIComponent(k)}`} />
        </Card>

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
            <BarList rows={s.byTopic.map((t) => ({ key: t.key, accuracy: t.accuracy, attempted: t.attempted, sub: t.subject }))} href={topicHref} />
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

export default scoped(PerformancePage);
