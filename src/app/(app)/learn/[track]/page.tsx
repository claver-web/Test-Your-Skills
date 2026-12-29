import { scoped } from "@/lib/user";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PracticeTopicButton } from "@/components/practice-topic-button";
import { Bubble } from "@/components/bubble";
import { Badge, PageHeader, button } from "@/components/ui";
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
        subtitle={`${t.tagline.replace(/\.$/, "")}. ${s.done} of ${s.total} chapters completed${s.avg ? `, average quiz score ${s.avg}%` : ""}.`}
        actions={
          <>
            <Link href="/learn" className={button("ghost")}>
              All subjects
            </Link>
            {canRevise && (
              <Link href={`/learn/${id}/revise`} className={button("secondary")}>
                Test me on what I&apos;ve learned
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
              <div className="mb-4 flex flex-wrap items-baseline gap-x-3">
                <h2 id={`lv-${lv}`} className="text-2xl font-bold">
                  Level {lv}: {LEVEL_NAME[lv]}
                </h2>
                <span className="text-sm text-muted">{LEVEL_BLURB[lv]}</span>
              </div>
              <ol className="relative space-y-3 before:absolute before:bottom-8 before:left-[1.25rem] before:top-8 before:w-1 before:rounded-full before:bg-line">
                {chapters.map((c) => {
                  const p = learn.progress[c.id];
                  const done = p?.status === "completed";
                  const isNext = s.next?.id === c.id;
                  return (
                    <li key={c.id} className="relative flex items-center gap-3 sm:gap-4">
                      <Bubble letter={String(t.chapters.indexOf(c) + 1)} state={done ? "right" : isNext ? "on" : undefined} size="2.75rem" />
                      <Link href={`/learn/${t.id}/${c.id}`} className={"answer flex min-w-0 flex-1 items-center gap-4 rounded-2xl p-4"} data-verdict={isNext ? "on" : undefined}>
                        <span className="text-3xl" aria-hidden>
                          {c.emoji}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-display text-lg font-bold leading-tight">{c.title}</span>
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
