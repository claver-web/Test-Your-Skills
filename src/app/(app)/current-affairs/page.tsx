import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icon";
import { NewsButton, NewsDesk, SaveStory, TILE, TileFace } from "@/components/news-actions";
import { Pagination } from "@/components/pagination";
import { Badge, Card, cx, fmtDate } from "@/components/ui";
import { hasApiKey } from "@/lib/ai";
import { istDay, newsView } from "@/lib/news";
import { newsPage, type Story } from "@/lib/news-view";
import { scoped } from "@/lib/user";

/* eslint-disable @next/next/no-img-element */
export const dynamic = "force-dynamic";
export const metadata = { title: "Current Affairs" };

const PERIOD = { today: ["Today’s News", "Today"], week: ["This Week", "This week"], all: ["All News", "All days"] } as const;
const TABS = ["news", "saved", "tests", "notes"] as const;
const many = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });

function Picture({ scope }: { scope: Story["scope"] }) {
  const size = "size-28 shrink-0 rounded-2xl sm:size-52";
  return scope === "india" ? (
    <img src="/art/parliament.webp" alt="" width={524} height={514} className={cx(size, "object-cover")} />
  ) : (
    <span className={cx(size, "grid place-items-center bg-[linear-gradient(145deg,#45a1ff,#1457ea)]")}>
      <Icon name="globe" size={72} />
    </span>
  );
}

function TopStory({ story }: { story: Story }) {
  const day = istDay(new Date(story.fetchedAt));
  return (
    <article className="relative rounded-3xl border border-[#2f55b5] bg-[linear-gradient(160deg,#12296a,#0a1a43_60%,#08153a)] p-4 hover:brightness-110 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <span className="gold rounded-full px-4 py-1 text-sm font-bold sm:text-base">🔥 Latest Update</span>
        <span className="flex items-center gap-2 rounded-full bg-good-soft px-4 py-1 text-sm font-semibold text-good">
          <span className="size-2.5 rounded-full bg-current" aria-hidden />
          {day === istDay() ? "Fetched Today" : `Fetched ${fmtDate(day)}`}
        </span>
      </div>
      <div className="flex gap-4 sm:gap-6">
        <Picture scope={story.scope} />
        <div className="min-w-0">
          <h2 className="line-clamp-3 text-xl font-bold leading-snug sm:text-3xl">
            <Link href={`/current-affairs/${story.id}`} className="after:absolute after:inset-0 after:rounded-3xl">
              {story.title}
            </Link>
          </h2>
          <p className="mt-2 line-clamp-4 text-sm text-[#c3cff0] sm:text-lg">{story.summary}</p>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-3 border-t border-line pt-3">
        <ul className="flex flex-1 flex-wrap gap-x-5 gap-y-1 text-sm font-medium sm:text-base">
          <li className="flex items-center gap-1.5"><Icon name="paper" size={19} className="text-brand" /> {many(story.points.length, "Key Point")}</li>
          <li className="flex items-center gap-1.5"><Icon name="bulb" size={19} className="text-hi" /> Quick Notes</li>
          <li className="flex items-center gap-1.5"><Icon name="play" size={19} className="text-brand" /> {many(story.questions, "MCQ")}</li>
        </ul>
        <span className="relative z-10">
          <SaveStory key={String(story.saved)} id={story.id} saved={story.saved} />
        </span>
        <span className="grid size-11 place-items-center rounded-full bg-[#2a3f9e]" aria-hidden>
          <Icon name="right" />
        </span>
      </div>
    </article>
  );
}

function StoryRow({ story, notes }: { story: Story; notes?: boolean }) {
  return (
    <li className="answer relative rounded-2xl p-5">
      <div className="mb-1 flex items-center gap-3">
        <Badge tone="brand">{story.category}</Badge>
        <span className="flex-1 text-sm text-muted">{fmtDate(story.date)}</span>
        <span className="relative z-10 -my-2">
          <SaveStory key={String(story.saved)} id={story.id} saved={story.saved} />
        </span>
      </div>
      <h3 className="text-xl font-bold leading-tight">
        <Link href={`/current-affairs/${story.id}`} className="after:absolute after:inset-0 after:rounded-2xl">
          {story.title}
        </Link>
      </h3>
      {notes ? (
        <ul className="read mt-3 space-y-1.5">
          {story.points.map((p, i) => (
            <li key={i} className="flex gap-3">
              <span className="text-hi" aria-hidden>•</span>
              {p}
            </li>
          ))}
        </ul>
      ) : (
        <>
          <p className="mt-1 line-clamp-2 text-muted">{story.summary}</p>
          <p className="mt-2 text-sm text-brand">
            {many(story.points.length, "key point")} • {many(story.questions, "MCQ")}
          </p>
        </>
      )}
    </li>
  );
}

const Nothing = ({ children }: { children: ReactNode }) => (
  <Card>
    <p className="text-center text-muted">{children}</p>
  </Card>
);

async function CurrentAffairsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const scope = sp.scope === "world" ? "world" : "india";
  const period = newsView(sp.period, "today");
  const tab = TABS.find((t) => t === sp.tab) ?? "news";
  const d = newsPage({ scope, period, page: Math.max(1, Number(sp.page) || 1), saved: tab === "saved" });
  const place = scope === "india" ? "India" : "World";
  const size = Math.min(10, d.testIds.length || 10);
  const to = (next: { tab?: string; scope?: string; period?: string }) => `/current-affairs?${new URLSearchParams({ scope, period, tab, ...next })}`;

  const pill = (href: string, label: string, on: boolean, icon?: IconName) => (
    <Link key={label} href={href} aria-current={on ? "page" : undefined} className={cx("flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full border px-5 font-semibold", on ? "border-fill bg-fill text-white" : "border-line bg-surface hover:bg-surface-2")}>
      {icon && <Icon name={icon} size={20} className={on ? "" : "text-muted"} />}
      {label}
    </Link>
  );
  const pages = <Pagination page={d.page} pages={d.pages} basePath="/current-affairs" params={{ scope, period, tab }} />;

  return (
    <>
      <header className="mb-5 flex items-center gap-3 sm:gap-4">
        <img src="/art/newspaper.webp" alt="" width={64} height={63} className="-ml-1 w-14 sm:w-20" />
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-bold leading-tight [text-wrap:nowrap] min-[380px]:text-xl sm:text-4xl">
            Current <span className="text-hi">Affairs</span>
          </h1>
          <p className="whitespace-nowrap text-xs text-muted sm:text-lg">Stay Updated • Stay Ahead</p>
        </div>
        <details key={scope + period} className="relative z-20">
          <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 rounded-full border border-line bg-surface px-3.5 text-xs font-semibold sm:px-5 sm:text-base [&::-webkit-details-marker]:hidden">
            <Icon name="tests" size={22} className="text-brand" />
            <span>
              {fmtDate(d.today)}
              <span className="flex items-center gap-0.5 font-normal text-muted">
                {place}, {PERIOD[period][1]} <Icon name="down" size={15} />
              </span>
            </span>
          </summary>
          <div className="absolute right-0 mt-2 w-72 space-y-3 rounded-2xl border border-line bg-surface p-4 shadow-2xl">
            <p className="font-bold">News from</p>
            <div className="grid grid-cols-2 gap-2">
              {pill(to({ scope: "india" }), "India", scope === "india")}
              {pill(to({ scope: "world" }), "World", scope === "world")}
            </div>
            <p className="font-bold">Days</p>
            <div className="grid gap-2">{(["today", "week", "all"] as const).map((p) => pill(to({ period: p }), PERIOD[p][1], p === period))}</div>
          </div>
        </details>
      </header>

      <nav aria-label="Current affairs" className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0">
        {pill(to({ tab: "news" }), PERIOD[period][0], tab === "news", "bolt")}
        {pill(to({ tab: "saved" }), "Saved", tab === "saved", "bookmark")}
        {pill(to({ tab: "tests" }), "My Tests", tab === "tests", "chart")}
        {pill(to({ tab: "notes" }), "Notes", tab === "notes", "paper")}
      </nav>

      <NewsDesk key={scope + period + tab} scope={scope} period={period === "week" ? "week" : "today"} hasAi={hasApiKey()} storyIds={d.items.slice(0, 5).map((n) => n.id)} testIds={d.testIds}>
        {tab === "news" && (
          <>
            {d.items.length ? (
              <TopStory story={d.items[0]} />
            ) : (
              <Card className="text-center">
                <img src="/art/newspaper.webp" alt="" width={96} height={94} className="mx-auto" />
                <h2 className="mt-2 text-xl font-bold">No news here yet</h2>
                <p className="mx-auto mt-1 max-w-md text-muted">Press “Fetch Latest News”. The AI reads the newspapers and writes notes and questions for you. It uses one AI use.</p>
              </Card>
            )}

            <div className="grid grid-cols-4 gap-2 sm:gap-4">
              <NewsButton job="fetch" className={cx(TILE, "bg-[linear-gradient(180deg,#3b82ff,#0c3fc0)]")}>
                <TileFace icon="globe">Fetch Latest News</TileFace>
              </NewsButton>
              <Link href={to({ tab: "notes" })} className={cx(TILE, "bg-[linear-gradient(180deg,#3a35a8,#1f2068)]")}>
                <TileFace icon="paper">Generate Notes</TileFace>
              </Link>
              <NewsButton job="mcqs" className={cx(TILE, "bg-[linear-gradient(180deg,#12805a,#0a4a3c)]")}>
                <TileFace icon="quiz">Create MCQs</TileFace>
              </NewsButton>
              <NewsButton job="test" className={cx(TILE, "bg-[linear-gradient(180deg,#d9831f,#8a4a1c)]")}>
                <TileFace icon="list">
                  Take <span className="hidden sm:inline">Current Affairs </span>Test
                </TileFace>
              </NewsButton>
            </div>

            <section className="relative flex items-center gap-3 rounded-3xl border border-[#5a3fd0] bg-[linear-gradient(120deg,#4c1fc4,#24146b_55%,#2a1a8a)] p-4 sm:gap-8 sm:p-7">
              <img src="/art/laurel.webp" alt="" width={346} height={339} className="w-28 shrink-0 sm:w-48" />
              <div className="min-w-0 flex-1">
                <span className="float-right rounded-full border border-[#6a55dd] px-3 py-0.5 text-xs font-semibold sm:text-base">
                  {size} Qs • {size} min
                </span>
                <h2 className="clear-right pt-1 text-lg font-bold sm:clear-none sm:pt-0 sm:text-3xl">Your Current Affairs Test</h2>
                <p className="mt-1 text-sm text-[#d5d0ff] sm:text-lg">Test your knowledge from latest news and important events.</p>
                <NewsButton job="test" className="gold press mt-3 flex min-h-12 w-full max-w-md items-center justify-center gap-2 rounded-full px-6 text-lg font-bold hover:brightness-105 disabled:opacity-50">
                  Start Test <Icon name="next" />
                </NewsButton>
              </div>
            </section>

            {d.activity.length > 0 && (
              <Card>
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden">
                    <Icon name="history" size={28} className="text-brand" />
                    <h2 className="flex-1 text-xl font-bold">Recent Activity</h2>
                    {d.activity.length > 1 && <span className="flex items-center gap-1 font-semibold text-brand group-open:[&>svg]:rotate-90">View All <Icon name="next" size={18} /></span>}
                  </summary>
                  <ul className="mt-4 space-y-4">{d.activity.slice(1).map(activityRow)}</ul>
                </details>
                <ul className="mt-4">{activityRow(d.activity[0])}</ul>
              </Card>
            )}

            <p className="flex items-center gap-4 rounded-3xl border border-[#1f7f7c] bg-[linear-gradient(100deg,#0b2f45,#0d5a55)] px-5 py-4 sm:text-lg">
              <Icon name="bulb" size={32} className="shrink-0 text-hi" />
              <span className="flex-1">
                <strong className="text-hi">Tip:</strong> Read today’s news, take the test and boost your preparation!
              </span>
              <Icon name="trend" size={40} className="shrink-0 text-good" />
            </p>

            {d.items.length > 1 && (
              <section>
                <h2 className="mb-3 text-2xl font-bold">More stories</h2>
                <ul className="space-y-3">{d.items.slice(1).map((n) => <StoryRow key={n.id} story={n} />)}</ul>
              </section>
            )}
            {pages}
          </>
        )}

        {tab === "saved" && (d.items.length ? <ul className="space-y-3">{d.items.map((n) => <StoryRow key={n.id} story={n} />)}</ul> : <Nothing>No saved stories yet. Press the bookmark on a story to keep it here.</Nothing>)}

        {tab === "notes" &&
          (d.items.length ? (
            <>
              <p className="text-muted">
                Key points to remember from {place} news, {PERIOD[period][1].toLowerCase()}.
              </p>
              <ul className="space-y-3">{d.items.map((n) => <StoryRow key={n.id} story={n} notes />)}</ul>
            </>
          ) : (
            <Nothing>No notes yet. Fetch the news and the AI writes notes for every story.</Nothing>
          ))}
        {(tab === "saved" || tab === "notes") && pages}

        {tab === "tests" && (
          <>
            <NewsButton job="test" className="gold press flex min-h-14 w-full items-center justify-center gap-2 rounded-full px-6 text-lg font-bold disabled:opacity-50">
              Start a new test <Icon name="next" />
            </NewsButton>
            {d.tests.length ? (
              <ul className="space-y-3">
                {d.tests.map((t) => (
                  <li key={t.id}>
                    <Link href={`/session/${t.id}`} className="answer flex items-center gap-4 rounded-2xl p-5">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-lg font-bold">{t.title}</span>
                        <span className="text-sm text-muted">{when(t.at)}</span>
                      </span>
                      <Badge tone={t.finished ? "good" : "brand"}>{t.finished ? `${t.right}/${t.total}` : "Resume"}</Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <Nothing>No current affairs tests yet. Start one to see your marks here.</Nothing>
            )}
          </>
        )}
      </NewsDesk>
    </>
  );
}

function activityRow(a: ReturnType<typeof newsPage>["activity"][number]) {
  return (
    <li key={a.kind + a.at} className="flex items-center gap-4">
      <span className={cx("grid size-10 shrink-0 place-items-center rounded-full", a.kind === "fetch" ? "bg-[var(--good-fill)]" : "bg-fill")}>
        <Icon name={a.kind === "fetch" ? "check" : "list"} size={24} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{a.kind === "fetch" ? `${a.scope === "india" ? "India" : "World"} News Fetched` : a.title}</span>
        <span className="text-sm text-muted">{when(a.at)}</span>
      </span>
      <Badge tone="good">{a.kind === "fetch" ? many(a.stories, "story", "stories") : `${a.right}/${a.total}`}</Badge>
    </li>
  );
}

export default scoped(CurrentAffairsPage);
