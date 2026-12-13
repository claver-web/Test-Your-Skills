import { scoped } from "@/lib/user";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PracticeTopicButton } from "@/components/practice-topic-button";
import { Badge, PageHeader, button, cx } from "@/components/ui";
import { LEVEL_BLURB, LEVEL_NAME, getTrack, type Level } from "@/lib/curriculum";
import { getDB } from "@/lib/db";
import { trackSummary } from "@/lib/learn";
import { SEED_LESSONS } from "@/lib/seed-lessons";

export const dynamic = "force-dynamic";

async function TrackPage({ params }: { params: Promise<{ track: string }> }) {
  const { track: id } = await params;
  const t = getTrack(id);
  if (!t) notFound();
  const s = trackSummary(id);
  const { learn } = getDB();
  const canRevise = t.chapters.some((c) => learn.progress[c.id] && learn.lessons[c.id]);

  return (
    <>
      <PageHeader
        title={`${t.emoji} ${t.title}`}
        subtitle={`${t.tagline} · ${s.done}/${s.total} chapters completed${s.avg ? ` · average quiz score ${s.avg}%` : ""}`}
        actions={
          <>
            <Link href="/learn" className={button("ghost")}>
              ← All subjects
            </Link>
            {canRevise && (
              <Link href={`/learn/${id}/revise`} className={button("secondary")}>
                🧪 Test me on what I&apos;ve learned
              </Link>
            )}
            <PracticeTopicButton subject={t.bankSubject} keyword={t.bankSubject.toLowerCase().split(" ")[0]} label={`Practise ${t.title} from my PDFs`} />
          </>
        }
      />

      <div className="space-y-8">
        {([1, 2, 3] as Level[]).map((lv) => {
          const chapters = t.chapters.filter((c) => c.level === lv);
          if (!chapters.length) return null;
          return (
            <section key={lv} aria-labelledby={`lv-${lv}`}>
              <div className="mb-3 flex items-baseline gap-3">
                <h2 id={`lv-${lv}`} className="text-lg font-semibold">
                  Level {lv} · {LEVEL_NAME[lv]}
                </h2>
                <span className="text-sm text-muted">{LEVEL_BLURB[lv]}</span>
              </div>
              <ol className="relative space-y-2 border-l-2 border-line pl-5">
                {chapters.map((c) => {
                  const p = learn.progress[c.id];
                  const done = p?.status === "completed";
                  const isNext = s.next?.id === c.id;
                  return (
                    <li key={c.id} className="relative">
                      <span className={cx("absolute -left-[31px] top-4 grid h-5 w-5 place-items-center rounded-full border-2 bg-bg text-[10px]", done ? "border-good bg-good text-white" : isNext ? "border-brand bg-brand text-brand-fg" : p ? "border-warn" : "border-line")}>{done ? "✓" : isNext ? "▶" : ""}</span>
                      <Link href={`/learn/${t.id}/${c.id}`} className={cx("flex items-center gap-4 rounded-2xl border p-4 transition hover:border-brand", isNext ? "border-brand bg-brand-soft" : "border-line bg-surface")}>
                        <span className="text-3xl" aria-hidden>
                          {c.emoji}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold">{c.title}</span>
                          <span className="block text-sm text-muted">{c.blurb}</span>
                        </span>
                        <span className="shrink-0 text-right text-xs">
                          {done ? <Badge tone="good">{p.bestScore}%</Badge> : p ? <Badge tone="warn">In progress</Badge> : isNext ? <Badge tone="brand">Up next</Badge> : null}
                          {SEED_LESSONS[c.id] && !p && <div className="mt-1 text-muted">works offline</div>}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </>
  );
}

export default scoped(TrackPage);
