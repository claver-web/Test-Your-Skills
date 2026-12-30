import { scoped } from "@/lib/user";
import Link from "next/link";
import { Card, PageHeader, Stat, button, cx } from "@/components/ui";
import { ALL_CHAPTERS, TRACKS } from "@/lib/curriculum";
import { Marks } from "@/components/bubble";
import { getDB } from "@/lib/db";
import { BADGES, earnedBadges, learnStreak, levelOf, levelTitle, nextChapter, resumeChapter, trackSummary, xpForLevel } from "@/lib/learn";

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

  const resume = resumeChapter();
  const start = nextChapter();

  const weak = attempted.filter((c) => prog[c.id].bestScore < 70).sort((a, b) => prog[a.id].bestScore - prog[b.id].bestScore).slice(0, 5);

  return (
    <>
      <PageHeader title="Learn from the basics" subtitle="Every subject starts at the very beginning (tables, grammar, the Constitution) and builds up one short lesson at a time." />

      <div className="mb-12 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <div className="flex items-center gap-4">
            <div className="bubble [--c:var(--hi)] [--on-c:#10233f] [--s:5.5rem]" data-state="on">{lvl}</div>
            <div className="min-w-0 flex-1">
              <div className="text-sm text-muted">Level {lvl}</div>
              <div className="font-display text-3xl font-extrabold leading-tight">{levelTitle(lvl)}</div>
              <div className="mt-2 h-3.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to next level">
                <div className="grow-x h-full rounded-full bg-fill" style={{ width: `${pct}%` }} />
              </div>
              <div className="mt-1 text-sm text-muted">
                {learn.xp} XP, {hi - learn.xp} more to reach level {lvl + 1}
              </div>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href={`/learn/${start.track}/${start.id}`} className={button("primary")}>
              {resume ? `Continue: ${start.title}` : `Start: ${start.title}`}
            </Link>
            <Link href="/learn/drill" className={button("secondary")}>
              Speed drill
            </Link>
          </div>
        </Card>
        <div className="grid grid-cols-2 content-center gap-x-4 gap-y-5 lg:pl-6">
          <Stat label="Streak" value={streak} hint={streak ? (streak === 1 ? "day" : "days in a row") : "learn today to start"} />
          <Stat label="Chapters done" value={`${completed}/${ALL_CHAPTERS.length}`} />
          <Stat label="Avg quiz score" value={attempted.length ? `${avg}%` : "–"} hint="best per chapter" />
          <Stat label="Drills played" value={learn.drillPlays} />
        </div>
      </div>

      <h2 className="mb-4 text-2xl font-bold">Choose a subject</h2>
      <div className="mb-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TRACKS.map((t) => {
          const s = trackSummary(t.id);
          return (
            <Link key={t.id} href={`/learn/${t.id}`} className="answer block rounded-2xl p-5">
              <div className="flex items-start justify-between">
                <span className="text-4xl" aria-hidden>{t.emoji}</span>
                {s.avg > 0 && <span className="rounded-md bg-surface-2 px-2 py-0.5 text-xs text-muted">avg {s.avg}%</span>}
              </div>
              <div className="mt-2 font-display text-2xl font-bold leading-tight">{t.title}</div>
              <div className="text-sm text-muted">{t.tagline}</div>
              <Marks total={s.total} done={s.done} label={`${t.title} chapters completed`} className="mt-4" />
              <div className="mt-1 text-sm text-muted">
                {s.done} of {s.total} chapters
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-1 text-xl font-bold">Needs revision</h2>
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
          <h2 className="mb-3 text-xl font-bold">Badges</h2>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-3">
            {BADGES.map((b) => (
              <div key={b.id} title={b.desc} className={cx("rounded-xl p-2.5 text-center", earned.has(b.id) ? "bg-hi text-[#10233f]" : "bg-surface-2 text-muted [&>div:first-child]:opacity-40 [&>div:first-child]:grayscale")}>
                <div className="text-2xl">{b.emoji}</div>
                <div className="text-sm font-semibold leading-tight">{b.name}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}

export default scoped(LearnHub);
