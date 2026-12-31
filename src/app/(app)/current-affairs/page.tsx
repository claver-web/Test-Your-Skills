import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icon";
import { NewsButton, NewsDesk, SaveStory } from "@/components/news-actions";
import { ShareButton } from "@/components/page-tools";
import { Pagination } from "@/components/pagination";
import { PageTop } from "@/components/site-sections";
import { Badge, Card, cx, fmtDate } from "@/components/ui";
import { hasApiKey } from "@/lib/ai";
import { newsView } from "@/lib/news";
import { newsPage, type Story } from "@/lib/news-view";
import { scoped } from "@/lib/user";

/* eslint-disable @next/next/no-img-element */
export const dynamic = "force-dynamic";
export const metadata = { title: "Current Affairs" };

const PERIOD = { today: ["Today’s News", "Today"], week: ["This Week", "This week"], all: ["All News", "All days"] } as const;
const TABS = ["news", "saved", "tests", "notes"] as const;
const many = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });

const TONE: Record<string, string> = { "Economy & Banking": "text-[#ffc27a] border-[#a8702f]", "Awards & Honours": "text-hi border-[#8a7430]", "Science & Technology": "text-[#6fe3f2] border-[#2b7f94]", Sports: "text-[#ffb0a0] border-[#94503f]", "International Relations": "text-[#b9b4ff] border-[#5a52b8]" };
const Category = ({ name }: { name: string }) => <span className={cx("w-fit rounded-full border px-3 py-0.5 text-sm font-semibold", TONE[name] ?? "border-[#2b8a72] text-good")}>{name}</span>;

/** The newest story, large, with its first facts. */
function TopStory({ story }: { story: Story }) {
  const space = story.category === "Science & Technology";
  return (
    <article className="relative isolate overflow-hidden rounded-3xl border-2 border-[#1f7f77] bg-[linear-gradient(110deg,#0b3340,#0b2a3c_55%,#0c2647)] p-5 sm:p-7">
      <div className={cx("absolute inset-y-0 right-0 -z-10 hidden w-72 md:block", !space && "[mask-image:linear-gradient(to_right,transparent,black_55%)]")}>
        {space || story.scope === "india" ? (
          <img src={space ? "/art/satellite.webp" : "/art/parliament.webp"} alt="" width={434} height={595} className={cx("h-full w-full object-cover", space && "[mask-image:linear-gradient(to_right,transparent,black_30%)]")} />
        ) : (
          <span className="grid h-full place-items-center text-[#2f7fd0]">
            <Icon name="globe" size={190} />
          </span>
        )}
      </div>
      <div className="md:mr-60">
        <p className="w-fit rounded-full border border-[#2b8a72] bg-[#0f4a48] px-4 py-1 text-sm font-semibold">🔥 LATEST UPDATE • {story.category.toUpperCase()}</p>
        <p className="mt-3 text-muted">
          {fmtDate(story.date)} • {story.minutes} min read • {many(story.questions, "MCQ")}
        </p>
        <h2 className="mt-1 text-2xl font-bold leading-snug sm:text-3xl">
          <Link href={`/current-affairs/${story.id}`} className="hover:underline">
            {story.title}
          </Link>
        </h2>
        <p className="mt-2 text-lg text-[#d3ddf7]">{story.summary}</p>
        <ul className="mt-4 space-y-2">
          {story.points.slice(0, 3).map((p, i) => (
            <li key={i} className="flex gap-3">
              <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[var(--good-fill)]">
                <Icon name="check" size={15} />
              </span>
              {p}
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Link href={`/current-affairs/${story.id}`} className="press inline-flex min-h-12 items-center gap-2 rounded-xl bg-fill px-6 text-lg font-semibold text-white hover:brightness-110">
            Read Complete Notes <Icon name="next" />
          </Link>
          <span className="rounded-full border border-line">
            <SaveStory key={String(story.saved)} id={story.id} saved={story.saved} />
          </span>
          <ShareButton title={story.title} path={`/current-affairs/${story.id}`} />
        </div>
      </div>
    </article>
  );
}

function StoryRow({ story, notes }: { story: Story; notes?: boolean }) {
  return (
    <li className="relative flex flex-col rounded-2xl border border-[#1f6a72] bg-[linear-gradient(140deg,#0c3040,#0b2240)] p-5 transition hover:brightness-125">
      <div className="flex items-start justify-between gap-3">
        <Category name={story.category} />
        <span className="relative z-10 -mr-2 -mt-2">
          <SaveStory key={String(story.saved)} id={story.id} saved={story.saved} />
        </span>
      </div>
      <h3 className="mt-1 text-xl font-bold leading-snug">
        <Link href={`/current-affairs/${story.id}`} className="after:absolute after:inset-0 after:rounded-2xl">
          {story.title}
        </Link>
      </h3>
      <p className="mt-1 text-sm text-muted">
        {fmtDate(story.date)} • {story.minutes} min read
      </p>
      {notes ? (
        <ul className="mt-3 space-y-1.5">
          {story.points.map((p, i) => (
            <li key={i} className="flex gap-3">
              <span className="text-hi" aria-hidden>•</span>
              {p}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 line-clamp-3 text-[#d3ddf7]">{story.summary}</p>
      )}
      <span className="mt-auto flex items-center gap-1.5 self-end pt-3 font-semibold text-brand" aria-hidden>
        Read Notes <Icon name="next" size={18} />
      </span>
    </li>
  );
}

const JOB = "press inline-flex min-h-12 items-center gap-2.5 rounded-xl px-5 font-semibold text-white hover:brightness-115 disabled:opacity-50";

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
  const d = newsPage({ scope, period, page: Math.max(1, Number(sp.page) || 1), saved: tab === "saved", category: sp.cat, search: sp.q?.slice(0, 80) });
  const place = scope === "india" ? "India" : "World";
  const size = Math.min(10, d.testIds.length || 10);
  const to = (next: { tab?: string; scope?: string; period?: string; cat?: string }) => `/current-affairs?${new URLSearchParams(Object.entries({ scope, period, tab, cat: sp.cat ?? "", q: sp.q ?? "", ...next }).filter(([, v]) => v))}`;

  const pill = (href: string, label: string, on: boolean, icon?: IconName) => (
    <Link key={label} href={href} aria-current={on ? "page" : undefined} className={cx("flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full border px-5 font-semibold", on ? "border-fill bg-fill text-white" : "border-line bg-surface hover:bg-surface-2")}>
      {icon && <Icon name={icon} size={20} className={on ? "" : "text-muted"} />}
      {label}
    </Link>
  );
  const pages = <Pagination page={d.page} pages={d.pages} basePath="/current-affairs" params={{ scope, period, tab, cat: sp.cat, q: sp.q }} />;

  return (
    <>
      <PageTop badge="Fresh news, written up for your exams" title={["Daily", "Current Affairs"]} text="The day’s news as short notes, with key points, questions and a monthly digest you can save.">
        <form role="search" className="flex min-h-12 items-center gap-2 rounded-xl border border-line bg-surface pl-4">
          <input type="hidden" name="scope" value={scope} />
          <input type="hidden" name="period" value={period} />
          <input type="hidden" name="tab" value={tab} />
          <Icon name="search" size={20} className="text-muted" />
          <input type="search" name="q" defaultValue={sp.q ?? ""} aria-label="Search the news" placeholder="Search topics, news…" className="w-44 bg-transparent outline-none placeholder:text-muted sm:w-56" />
          <button className="min-h-12 rounded-r-xl px-4 font-semibold text-brand hover:bg-surface-2">Search</button>
        </form>
        <details key={scope + period} className="relative z-20">
          <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-semibold leading-tight [&::-webkit-details-marker]:hidden">
            <Icon name="tests" size={22} className="text-brand" />
            <span>
              {fmtDate(d.today)}
              <span className="flex items-center gap-0.5 font-normal text-muted">
                {place}, {PERIOD[period][1]} <Icon name="down" size={15} />
              </span>
            </span>
          </summary>
          <div className="absolute left-0 mt-2 w-72 md:left-auto md:right-0 space-y-3 rounded-2xl border border-line bg-surface p-4 shadow-2xl">
            <p className="font-bold">News from</p>
            <div className="grid grid-cols-2 gap-2">
              {pill(to({ scope: "india" }), "India", scope === "india")}
              {pill(to({ scope: "world" }), "World", scope === "world")}
            </div>
            <p className="font-bold">Days</p>
            <div className="grid gap-2">{(["today", "week", "all"] as const).map((p) => pill(to({ period: p }), PERIOD[p][1], p === period))}</div>
          </div>
        </details>
      </PageTop>

      <nav aria-label="Current affairs" className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0">
        {pill(to({ tab: "news" }), PERIOD[period][0], tab === "news", "bolt")}
        {pill(to({ tab: "saved" }), "Saved", tab === "saved", "bookmark")}
        {pill(to({ tab: "tests" }), "My Tests", tab === "tests", "chart")}
        {pill(to({ tab: "notes" }), "Notes", tab === "notes", "paper")}
      </nav>

      {tab !== "tests" && d.categories.length > 1 && (
        <nav aria-label="Category" className="mb-6 flex flex-wrap gap-2">
          {[{ name: "", count: 0 }, ...d.categories].map((c) => {
            const on = (sp.cat ?? "") === c.name;
            return (
              <Link key={c.name} href={to({ cat: c.name })} aria-current={on ? "true" : undefined} className={cx("rounded-full border px-4 py-1.5 font-medium", on ? "border-hi bg-fill text-white" : "border-line bg-surface hover:bg-surface-2")}>
                {c.name || "All"}
              </Link>
            );
          })}
        </nav>
      )}

      <NewsDesk key={scope + period + tab} scope={scope} period={period === "week" ? "week" : "today"} hasAi={hasApiKey()} storyIds={d.items.slice(0, 5).map((n) => n.id)} testIds={d.testIds}>
        {tab === "news" && (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
            <div className="space-y-6">
              {d.items.length ? (
                <TopStory story={d.items[0]} />
              ) : (
                <Card className="py-10 text-center">
                  <img src="/art/newspaper.webp" alt="" width={96} height={94} className="mx-auto" />
                  <h2 className="mt-2 text-2xl font-bold">{sp.q || sp.cat ? "Nothing matches" : "No news here yet"}</h2>
                  <p className="mx-auto mt-1 max-w-md text-lg text-muted">{sp.q || sp.cat ? "Try another word or category, or choose more days." : "Press “Fetch Latest News”. The AI reads the newspapers and writes notes and questions for you. It uses one AI use."}</p>
                </Card>
              )}
              <div className="flex flex-wrap gap-3">
                <NewsButton job="fetch" className={cx(JOB, "bg-[linear-gradient(180deg,#3b82ff,#0c4fe0)]")}>
                  <Icon name="globe" /> Fetch Latest News
                </NewsButton>
                <NewsButton job="mcqs" className={cx(JOB, "bg-[linear-gradient(180deg,#12805a,#0a5a45)]")}>
                  <Icon name="quiz" /> Create MCQs
                </NewsButton>
                <Link href={to({ tab: "notes" })} className={cx(JOB, "bg-[linear-gradient(180deg,#3a35a8,#28297a)]")}>
                  <Icon name="paper" /> Read All Notes
                </Link>
              </div>
              {d.items.length > 1 && (
                <section aria-labelledby="digests">
                  <h2 id="digests" className="mb-4 flex items-center gap-4 text-2xl font-bold">
                    {period === "today" ? "Today’s News Digests" : "News Digests"}
                    <span className="h-0.5 w-24 rounded bg-[linear-gradient(90deg,#38cf9b,transparent)]" aria-hidden />
                  </h2>
                  <ul className="grid gap-4 xl:grid-cols-2">{d.items.slice(1).map((n) => <StoryRow key={n.id} story={n} />)}</ul>
                </section>
              )}
              {pages}
            </div>
            <aside className="space-y-6">
              <section className="rounded-3xl border border-[#5a3fb0] bg-[linear-gradient(150deg,#2c1f63,#1a1546)] p-6">
                <div className="flex items-start gap-3">
                  <img src="/art/target.webp" alt="" width={46} height={46} />
                  <div className="flex-1">
                    <h2 className="text-xl font-bold leading-snug">Daily Current Affairs Quiz</h2>
                    <p className="text-[#c3cff0]">
                      {size} MCQs • {size} Minutes
                    </p>
                  </div>
                  <img src="/art/cup.webp" alt="" width={400} height={392} className="w-16" />
                </div>
                {d.sample && (
                  <div className="mt-4 border-t border-white/15 pt-4">
                    <p className="font-semibold">
                      <span className="text-hi">Q1.</span> {d.sample.text}
                    </p>
                    <ul className="mt-3 grid grid-cols-2 gap-2 text-[15px]">
                      {d.sample.options.map((o, i) => (
                        <li key={i} className="rounded-lg border border-white/20 bg-white/5 px-3 py-2">
                          {String.fromCharCode(65 + i)}. {o}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <NewsButton job="test" className="press mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-fill text-lg font-semibold text-white hover:brightness-110 disabled:opacity-50">
                  Start Practice Quiz <Icon name="next" />
                </NewsButton>
              </section>

              {d.months.length > 0 && (
                <section className="rounded-3xl border border-[#8a7430] bg-[linear-gradient(150deg,#3a3428,#24222e)] p-6">
                  <h2 className="text-xl font-bold">📚 Monthly Digests</h2>
                  <p className="text-[#d9d2bd]">All your {place} notes and MCQs, ready to save as a PDF</p>
                  <ul className="mt-3 divide-y divide-white/15">
                    {d.months.slice(0, 6).map((m) => (
                      <li key={m} className="flex items-center justify-between gap-3 py-2.5">
                        {new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" })}
                        <Link href={`/current-affairs/digest/${m}?scope=${scope}`} className="flex items-center gap-1.5 rounded-lg border border-[#a88a35] px-3 py-1 text-sm font-semibold text-hi hover:bg-hi/15">
                          Get PDF <Icon name="download" size={17} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {d.categories.length > 0 && (
                <Card>
                  <h2 className="mb-3 text-xl font-bold">Topics in the News</h2>
                  <ul className="flex flex-wrap gap-2">
                    {d.categories.map((c) => (
                      <li key={c.name}>
                        <Link href={to({ cat: c.name })} className="block rounded-full border border-line bg-surface-2/60 px-3.5 py-1 hover:border-brand">
                          {c.name} <span className="text-muted">{c.count}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}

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

            </aside>
          </div>
        )}

        {tab === "saved" && (d.items.length ? <ul className="grid gap-4 lg:grid-cols-2">{d.items.map((n) => <StoryRow key={n.id} story={n} />)}</ul> : <Nothing>No saved stories yet. Press the bookmark on a story to keep it here.</Nothing>)}

        {tab === "notes" &&
          (d.items.length ? (
            <>
              <p className="text-muted">
                Key points to remember from {place} news, {PERIOD[period][1].toLowerCase()}.
              </p>
              <ul className="grid gap-4 lg:grid-cols-2">{d.items.map((n) => <StoryRow key={n.id} story={n} notes />)}</ul>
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
