import Link from "next/link";
import { TRACKS } from "@/lib/curriculum";
import { getDB } from "@/lib/db";
import { levelOf, levelTitle, trackSummary } from "@/lib/learn";
import { Card, accuracyColor, cx } from "./ui";

/** Learning progress per subject: completion, mastery (avg best quiz score) and chapters to revise. */
export function LearnPerformance() {
  const { learn } = getDB();
  const rows = TRACKS.map((t) => trackSummary(t.id)).filter((s) => s.started > 0);
  const lvl = levelOf(learn.xp);
  return (
    <Card className="lg:col-span-2">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold">Learning progress</h2>
        <span className="text-sm text-muted">
          Level {lvl}, {levelTitle(lvl)}, {learn.xp} XP
        </span>
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-muted">
          You haven&apos;t started a lesson yet.{" "}
          <Link href="/learn" className="text-brand underline">
            Begin with the basics
          </Link>
          .
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {rows.map((s) => (
            <li key={s.track.id}>
              <Link href={`/learn/${s.track.id}`} className="block rounded-xl border-2 border-line p-4 hover:border-brand">
                <div className="mb-2 flex items-baseline justify-between">
                  <span className="font-medium">
                    {s.track.emoji} {s.track.title}
                  </span>
                  <span className="text-xs text-muted">
                    {s.done}/{s.total} chapters
                  </span>
                </div>
                <div className="mb-1 flex justify-between text-xs text-muted">
                  <span>Mastery (avg best quiz score)</span>
                  <span className="tabular-nums">{s.avg}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                  <div className={cx("h-full rounded-full", accuracyColor(s.avg))} style={{ width: `${Math.max(s.avg, 2)}%` }} />
                </div>
                {s.weak.length > 0 && <div className="mt-2 text-xs text-bad">Revise: {s.weak.slice(0, 3).map((c) => c.title).join(", ")}</div>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
