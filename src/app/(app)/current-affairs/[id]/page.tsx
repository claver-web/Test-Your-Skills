import Link from "next/link";
import { notFound } from "next/navigation";
import { scoped } from "@/lib/user";
import { getDB } from "@/lib/db";
import { SaveStory } from "@/components/news-actions";
import { StartQuiz } from "@/components/start-quiz";
import { Badge, fmtDate } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Current Affairs" };

/** Reader mode: one story, nothing else on the page. */
async function StoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDB();
  const n = (db.news ?? []).find((x) => x.id === id);
  if (!n) notFound();
  const live = new Set(db.questions.map((q) => q.id));
  const ids = n.questionIds.filter((q) => live.has(q));
  const back = n.scope === "world" ? "/current-affairs?scope=world" : "/current-affairs";

  return (
    <article className="mx-auto max-w-2xl">
      <Link href={back} className="text-sm font-semibold text-brand hover:underline">
        Back to {n.scope === "world" ? "World" : "India"} news
      </Link>

      <header className="mt-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="brand">{n.category}</Badge>
          <span className="text-sm text-muted">{fmtDate(n.date)}</span>
        </div>
        <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">{n.title}</h1>
        <p className="read mt-4 text-xl leading-relaxed text-muted">{n.summary}</p>
      </header>

      <div className="read mt-8 space-y-5 text-[19px] leading-[1.75]">
        {n.body.split(/\n\s*\n/).map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      {n.points.length > 0 && (
        <section className="mt-10 border-t border-line pt-6">
          <h2 className="text-xl font-bold">Remember for the exam</h2>
          <ul className="read mt-3 space-y-2 text-[18px] leading-relaxed">
            {n.points.map((p, i) => (
              <li key={i} className="flex gap-3">
                <span className="dot mt-2.5 shrink-0" data-on aria-hidden />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {n.whyItMatters && (
        <section className="mt-8 rounded-xl bg-surface-2 p-5">
          <h2 className="text-base font-bold">Why it matters</h2>
          <p className="read mt-1 text-[17px] leading-relaxed">{n.whyItMatters}</p>
        </section>
      )}

      <div className="mt-10 flex flex-wrap items-center gap-4 border-t border-line pt-6">
        {ids.length > 0 ? <StartQuiz ids={ids} label={`Practise ${ids.length} questions`} title={n.title.slice(0, 100)} /> : <p className="text-sm text-muted">No questions were made for this story.</p>}
        <SaveStory id={n.id} saved={!!db.savedNews?.includes(n.id)} label />
      </div>

      {n.sources.length > 0 && (
        <p className="mt-8 text-sm text-muted">
          Sources:{" "}
          {n.sources.map((s, i) => (
            <span key={s.url}>
              {i > 0 && ", "}
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-ink">
                {s.title}
              </a>
            </span>
          ))}
          . The AI wrote this from these pages, so check important facts before you rely on them.
        </p>
      )}
    </article>
  );
}

export default scoped(StoryPage);
