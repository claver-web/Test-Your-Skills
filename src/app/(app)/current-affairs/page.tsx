import Link from "next/link";
import { scoped } from "@/lib/user";
import { getDB } from "@/lib/db";
import { hasApiKey } from "@/lib/ai";
import { istDay } from "@/lib/news";
import { NewsFetcher } from "@/components/news-fetcher";
import { Pagination } from "@/components/pagination";
import { StartQuiz } from "@/components/start-quiz";
import { Badge, PageHeader, cx, fmtDate } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Current Affairs" };
const PAGE_SIZE = 20;

const dayLabel = (day: string) => {
  const today = istDay();
  if (day === today) return "Today";
  if (new Date(today + "T00:00:00Z").getTime() - new Date(day + "T00:00:00Z").getTime() === 86400_000) return "Yesterday";
  return fmtDate(day);
};

async function CurrentAffairsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const scope = sp.scope === "world" ? "world" : "india";
  const page = Math.max(1, Number(sp.page) || 1);

  const all = (getDB().news ?? [])
    .filter((n) => n.scope === scope)
    .sort((a, b) => b.date.localeCompare(a.date) || b.fetchedAt.localeCompare(a.fetchedAt));
  const pages = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
  const items = all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const recentIds = all.slice(0, 15).flatMap((n) => n.questionIds);

  const groups: { day: string; list: typeof items }[] = [];
  for (const n of items) {
    const last = groups[groups.length - 1];
    if (last && last.day === n.date) last.list.push(n);
    else groups.push({ day: n.date, list: [n] });
  }

  const tab = (s: "india" | "world", label: string) => (
    <Link
      href={s === "india" ? "/current-affairs" : "/current-affairs?scope=world"}
      aria-current={scope === s ? "page" : undefined}
      className={cx("flex-1 rounded-md px-5 py-2 text-center text-sm font-semibold sm:flex-none", scope === s ? "bg-ink text-surface" : "hover:bg-surface-2")}
    >
      {label}
    </Link>
  );

  return (
    <>
      <PageHeader title="Current Affairs" subtitle="The AI agent finds the latest news, writes it up for you to read, and makes questions to practise." />

      <div className="mb-6 flex gap-1 rounded-lg border border-line bg-surface-2 p-1 sm:inline-flex" role="group" aria-label="News from">
        {tab("india", "India")}
        {tab("world", "World")}
      </div>

      {hasApiKey() ? (
        <NewsFetcher scope={scope} />
      ) : (
        <p className="rounded-lg bg-warn-soft px-3 py-2 text-sm text-warn">Fetching news needs an AI key. Add GEMINI_API_KEY to .env.local and restart.</p>
      )}

      {all.length > 0 && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
          <p className="text-sm text-muted">{scope === "india" ? "India" : "World"} news you have saved: {all.length}</p>
          {recentIds.length > 0 && <StartQuiz ids={recentIds} label="Practise recent news" title={`${scope === "india" ? "India" : "World"} current affairs`} variant="secondary" />}
        </div>
      )}

      {all.length === 0 ? (
        <p className="mt-8 text-[15px] text-muted">
          No {scope === "india" ? "India" : "world"} news saved yet. Press <strong className="text-ink">Get today’s news</strong> and it will appear here.
        </p>
      ) : (
        <div className="mt-2 space-y-8">
          {groups.map((g) => (
            <section key={g.day}>
              <h2 className="mb-1 mt-6 text-sm font-semibold text-muted">{dayLabel(g.day)}</h2>
              <ul className="divide-y divide-line border-y border-line">
                {g.list.map((n) => (
                  <li key={n.id}>
                    <Link href={`/current-affairs/${n.id}`} className="block py-4 hover:bg-surface-2/60 sm:px-2">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <Badge tone="brand">{n.category}</Badge>
                        <span className="text-xs text-muted">{n.questionIds.length} questions</span>
                      </div>
                      <div className="text-lg font-bold leading-snug">{n.title}</div>
                      <p className="mt-1 line-clamp-2 text-[15px] text-muted">{n.summary}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <Pagination page={page} pages={pages} basePath="/current-affairs" params={{ scope: scope === "world" ? "world" : undefined }} />
        </div>
      )}
    </>
  );
}

export default scoped(CurrentAffairsPage);
