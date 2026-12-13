import { scoped } from "@/lib/user";
import Link from "next/link";
import { Card, PageHeader, Stat, button, cx } from "@/components/ui";
import { ALL_CHAPTERS, TRACKS, getChapter } from "@/lib/curriculum";
import { getDB } from "@/lib/db";
import { BADGES, earnedBadges, learnStreak, levelOf, levelTitle, trackSummary, xpForLevel } from "@/lib/learn";

export const dynamic = "force-dynamic";
export const metadata = { title: "Learn" };

function LearnHub() {
  const { learn } = getDB();
  const lvl = levelOf(learn.xp);
  const lo = xpForLevel(lvl);
  const hi = xpForLevel(lvl + 1);
  const pct = Math.round(((learn.xp - lo) / (hi - lo)) * 100);
  const streak = learnStreak(learn.days);
  const earned = new Set(earnedBadges().map((b) => b.id));
  const prog = learn.progress;
  const completed = ALL_CHAPTERS.filter((c) => prog[c.id]?.status === "completed").length;
  const attempted = ALL_CHAPTERS.filter((c) => (prog[c.id]?.attempts ?? 0) > 0);
  const avg = attempted.length ? Math.round(attempted.reduce((n, c) => n + prog[c.id].bestScore, 0) / attempted.length) : 0;

  const recent = Object.entries(prog)
    .filter(([, p]) => p.status === "started")
    .sort((a, b) => b[1].lastAt.localeCompare(a[1].lastAt))[0];
  const resume = recent ? getChapter(recent[0]) : undefined;
  const start = resume ?? TRACKS[0].chapters.find((c) => prog[c.id]?.status !== "completed") ?? TRACKS[0].chapters[0];

  const weak = attempted.filter((c) => prog[c.id].bestScore < 70).sort((a, b) => prog[a.id].bestScore - prog[b.id].bestScore).slice(0, 5);

  return (
    <>
      <PageHeader title="Learn from the basics" subtitle="A teacher in your pocket. Every subject starts at the very beginning (tables, grammar, the Constitution) and builds up step by step, with quizzes, XP and badges along the way." />

      <div className="mb-6 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card className="bg-gradient-to-br from-brand-soft to-surface">
          <div className="flex items-center gap-4">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-brand text-2xl font-bold text-brand-fg">{lvl}</div>
            <div className="min-w-0 flex-1">
              <div className="text-sm text-muted">Level {lvl}</div>
              <div className="text-xl font-semibold">{levelTitle(lvl)}</div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to next level">
                <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${pct}%` }} />
              </div>
              <div className="mt-1 text-xs text-muted">
                {learn.xp} XP · {hi - learn.xp} to level {lvl + 1}
              </div>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href={`/learn/${start.track}/${start.id}`} className={button("primary")}>
              {resume ? `Continue: ${start.title}` : `Start: ${start.title}`}
            </Link>
            <Link href="/learn/drill" className={button("secondary")}>
              ⚡ Speed drill
            </Link>
          </div>
        </Card>
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Streak" value={`🔥 ${streak}`} hint={streak ? "days in a row" : "learn today to start"} />
          <Stat label="Chapters done" value={`${completed}/${ALL_CHAPTERS.length}`} />
          <Stat label="Avg quiz score" value={attempted.length ? `${avg}%` : "–"} hint="best per chapter" />
          <Stat label="Drills played" value={learn.drillPlays} />
        </div>
      </div>

      <h2 className="mb-3 text-lg font-bold text-ink">Choose a subject</h2>
      <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TRACKS.map((t) => {
          const s = trackSummary(t.id);
          const p = Math.round((s.done / s.total) * 100);
          return (
            <Link key={t.id} href={`/learn/${t.id}`} className="group rounded-2xl border border-line bg-surface p-4 transition hover:border-brand hover:shadow-sm">
              <div className="flex items-start justify-between">
                <span className="text-3xl">{t.emoji}</span>
                {s.avg > 0 && <span className="rounded-md bg-surface-2 px-2 py-0.5 text-xs text-muted">avg {s.avg}%</span>}
              </div>
              <div className="mt-2 text-lg font-semibold group-hover:text-brand">{t.title}</div>
              <div className="text-sm text-muted">{t.tagline}</div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2">
                <div className="h-full rounded-full bg-good" style={{ width: `${Math.max(p, s.done ? 4 : 0)}%` }} />
              </div>
              <div className="mt-1 text-xs text-muted">
                {s.done}/{s.total} chapters
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-1 font-semibold">Needs revision</h2>
          <p className="mb-3 text-xs text-muted">Chapters where your best quiz score is below 70%.</p>
          {weak.length === 0 ? (
            <p className="text-sm text-muted">{attempted.length ? "Nothing weak right now. Great job!" : "Finish a chapter quiz to see where to improve."}</p>
          ) : (
            <ul className="divide-y divide-line">
              {weak.map((c) => (
                <li key={c.id}>
                  <Link href={`/learn/${c.track}/${c.id}`} className="flex items-center justify-between py-2.5 hover:text-brand">
                    <span>
                      {c.emoji} {c.title}
                    </span>
                    <span className="text-sm font-medium text-bad">{prog[c.id].bestScore}%</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <h2 className="mb-3 font-semibold">Badges</h2>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-3">
            {BADGES.map((b) => (
              <div key={b.id} title={b.desc} className={cx("rounded-xl border p-2.5 text-center", earned.has(b.id) ? "border-warn/50 bg-warn-soft" : "border-line opacity-50 grayscale")}>
                <div className="text-2xl">{b.emoji}</div>
                <div className="text-xs font-medium">{b.name}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}

export default scoped(LearnHub);
