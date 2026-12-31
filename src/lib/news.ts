import { z } from "zod";
import { addQuestions, getDB, mutate, uid } from "./db";
import { normalizeExtracted } from "./extract";
import { generateStructured, research } from "./llm";
import type { NewsItem } from "./types";

export type Scope = "india" | "world";
export type Period = "today" | "week";

export const CATEGORIES = [
  "Government & Polity",
  "Economy & Banking",
  "International Relations",
  "Science & Technology",
  "Environment",
  "Defence & Security",
  "Sports",
  "Awards & Honours",
  "Appointments",
  "Schemes & Policies",
  "Places & Culture",
] as const;

/** Free public RSS feeds. The agent reads these first: real stories, real links, and no search quota needed. */
const FEEDS: Record<Scope, { publisher: string; url: string }[]> = {
  india: [
    { publisher: "The Hindu", url: "https://www.thehindu.com/news/national/feeder/default.rss" },
    { publisher: "The Hindu", url: "https://www.thehindu.com/business/feeder/default.rss" },
    { publisher: "The Indian Express", url: "https://indianexpress.com/section/india/feed/" },
    { publisher: "Hindustan Times", url: "https://www.hindustantimes.com/feeds/rss/india-news/rssfeed.xml" },
    { publisher: "Business Standard", url: "https://www.business-standard.com/rss/economy-policy-102.rss" },
  ],
  world: [
    { publisher: "The Hindu", url: "https://www.thehindu.com/news/international/feeder/default.rss" },
    { publisher: "The Indian Express", url: "https://indianexpress.com/section/world/feed/" },
    { publisher: "Hindustan Times", url: "https://www.hindustantimes.com/feeds/rss/world-news/rssfeed.xml" },
    { publisher: "BBC News", url: "https://feeds.bbci.co.uk/news/world/rss.xml" },
    { publisher: "Al Jazeera", url: "https://www.aljazeera.com/xml/rss/all.xml" },
  ],
};

const SCOPE_TEXT: Record<Scope, string> = {
  india:
    "India: national news. Government decisions, schemes, bills and laws, court rulings of public importance, the economy and RBI, appointments, awards, science and defence, the environment, sports achievements, and places or people in the news",
  world:
    "the world, focused on international relations: India's ties with other countries, summits, treaties and agreements, wars and conflicts, the UN and other global organisations, global reports and rankings, and major world events",
};

/** Today's date in India (YYYY-MM-DD). */
export const istDay = (d = new Date()) => new Date(d.getTime() + 5.5 * 3600_000).toISOString().slice(0, 10);
const addDays = (day: string, n: number) => new Date(new Date(day + "T00:00:00Z").getTime() + n * 86400_000).toISOString().slice(0, 10);

/* ───────────────────────── Reading the feeds ───────────────────────── */

interface Entry {
  title: string;
  link: string;
  desc: string;
  at: number;
  publisher: string;
}

const UA = "Mozilla/5.0 (compatible; ExamPrepBot/1.0)";

const decode = (s: string) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;|&rsquo;|&lsquo;/g, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, h: string) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d: string) => String.fromCodePoint(Number(d)))
    .replace(/\s+/g, " ")
    .trim();

const tag = (block: string, name: string) => new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i").exec(block)?.[1] ?? "";

/** Only fetch ordinary public web pages. */
function publicUrl(u: string): string | null {
  try {
    const url = new URL(u.trim());
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (/^(localhost|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|0\.|\[)/i.test(url.hostname)) return null;
    return url.toString();
  } catch {
    return null;
  }
}

function parseFeed(xml: string, publisher: string): Entry[] {
  const blocks = xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi) ?? [];
  const out: Entry[] = [];
  for (const b of blocks) {
    const title = decode(tag(b, "title"));
    const link = decode(tag(b, "link")) || /<link[^>]*href="([^"]+)"/i.exec(b)?.[1] || "";
    const when = tag(b, "pubDate") || tag(b, "published") || tag(b, "updated") || tag(b, "dc:date");
    const at = new Date(decode(when)).getTime();
    const url = publicUrl(link);
    if (!title || !url || !Number.isFinite(at)) continue;
    out.push({ title, link: url, desc: decode(tag(b, "description") || tag(b, "summary") || tag(b, "content:encoded")).slice(0, 400), at, publisher });
  }
  return out;
}

async function getText(url: string, ms: number): Promise<string> {
  const res = await fetch(url, { headers: { "user-agent": UA, accept: "text/html,application/xml,application/rss+xml,*/*" }, signal: AbortSignal.timeout(ms), redirect: "follow" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.text()).slice(0, 2_500_000);
}

const wordSet = (s: string) => new Set(s.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter((w) => w.length > 3));
function overlap(A: Set<string>, B: Set<string>) {
  if (!A.size || !B.size) return 0;
  let hit = 0;
  for (const w of A) if (B.has(w)) hit++;
  return hit / Math.min(A.size, B.size);
}
/** Two headlines about the same story share most of their longer words. */
const sameStory = (a: string, b: string) => overlap(wordSet(a), wordSet(b)) >= 0.7;

interface Cluster {
  head: Entry;
  /** Every paper that carried the story. A story many papers run is usually an important one. */
  papers: Entry[];
}

/** Group the same story reported by different papers, newest and most widely reported first. */
function cluster(entries: Entry[]): Cluster[] {
  const sets = entries.map((e) => wordSet(e.title));
  const out: { c: Cluster; set: Set<string> }[] = [];
  entries.forEach((e, i) => {
    const hit = out.find((x) => overlap(x.set, sets[i]) >= 0.6);
    if (hit) {
      if (!hit.c.papers.some((p) => p.publisher === e.publisher)) hit.c.papers.push(e);
    } else out.push({ c: { head: e, papers: [e] }, set: sets[i] });
  });
  return out.map((x) => x.c).sort((a, b) => b.papers.length - a.papers.length || b.head.at - a.head.at);
}

/** The readable text of an article page: its paragraphs. Empty when the site hides it behind a paywall. */
async function articleText(url: string): Promise<string> {
  try {
    const html = (await getText(url, 10_000)).replace(/<(script|style|noscript|svg|header|footer|nav|aside)[\s\S]*?<\/\1>/gi, " ");
    const paras = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => decode(m[1])).filter((p) => p.length > 50 && !/^(subscribe|sign in|read more|also read|follow us|copyright)/i.test(p));
    return paras.join("\n").slice(0, 3500);
  } catch {
    return "";
  }
}

async function pool<T, R>(items: T[], size: number, fn: (x: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i]);
      }
    }),
  );
  return out;
}

/* ───────────────────────── AI steps ───────────────────────── */

const pickSystem = (scope: Scope) => `You choose news for students preparing for Indian competitive exams (SSC, UPSC, Railway, Banking, State PSC, Defence).
From the numbered headlines, pick the stories an exam is most likely to ask about.
${
  scope === "india"
    ? "Favour: government decisions, schemes, bills and laws, important court rulings, the economy and RBI, appointments, awards, science and technology, defence, the environment, reports and rankings, and important sports results."
    : "Favour: India's relations with other countries, summits, treaties and agreements, the UN and other global bodies, wars and conflicts, global economic events, international reports and rankings, and the deaths or appointments of world leaders. Skip a foreign country's domestic politics unless it has global importance."
}
Skip crime, accidents, celebrity and entertainment, opinion, routine party politics and weather.
IMPORTANT: several headlines are often about the same event (for example the same person's death, the same bill, or the same match). Pick only ONE headline for each event. Prefer stories that several papers carry.
Return the numbers of the stories you pick, most important first.`;
const PickOut = z.object({ picks: z.array(z.number()) });

const StoryOut = z.object({
  ref: z.number(),
  date: z.string(),
  category: z.enum(CATEGORIES),
  title: z.string(),
  summary: z.string(),
  body: z.string(),
  points: z.array(z.string()),
  why_it_matters: z.string(),
  mcqs: z.array(
    z.object({
      question: z.string(),
      options: z.array(z.string()),
      answer_index: z.number(),
      explanation: z.string(),
      difficulty: z.enum(["basic", "intermediate", "advanced"]),
    }),
  ),
});
const NewsOut = z.object({ stories: z.array(StoryOut) });

const WRITE_SYSTEM = `You turn news articles into study material for Indian government-exam students.
Use ONLY facts that are in the text you are given. Never add facts from memory. If the text is thin, write a shorter story and fewer points rather than inventing details.

For every story write:
- ref: the number in the story's heading.
- title: a neutral headline of at most 90 characters.
- summary: one or two plain sentences.
- body: two or three short paragraphs separated by a blank line, at most 150 words in total, in simple English a student reads easily.
- points: three to five facts worth remembering for an exam (names, numbers, places, dates, full forms).
- why_it_matters: one or two sentences on why an exam could ask about it.
- mcqs: three multiple-choice questions a real exam could ask, each answerable from the story. Exactly four options, one correct answer, answer_index is 0-based, a one or two sentence explanation, and a mix of difficulties. Do not put the answer in the question.
- date: the story's date as YYYY-MM-DD, taken from its heading.`;

const RESEARCH_SYSTEM = `You are a news researcher for students preparing for Indian competitive exams (SSC, UPSC, Railway, Banking, State PSC, Defence).
Search the web for the real news of the requested period and report only what the pages you read actually say. Never invent a fact.
Pick stories an exam is likely to ask about (facts with names, numbers, places, dates, schemes, agreements, awards, appointments, reports). Skip opinion, crime and celebrity news. Prefer reliable sources such as PIB, The Hindu, Indian Express, Business Standard, Reuters, BBC.

Write plain text in exactly this format, with no other text before or after:
### YYYY-MM-DD | Category | Headline
Four to six factual lines: who, what, where, when, key numbers and names.
Source: publisher name`;

/** The first day a tab shows. "Today" goes back one day, as the newspapers of today mostly report yesterday. */
export const firstDay = (view: "today" | "week" | "all"): string => (view === "all" ? "" : addDays(istDay(), view === "today" ? -1 : -6));
export const newsView = (v: string | null | undefined, other: "today" | "all"): "today" | "week" | "all" => (v === "today" || v === "week" || v === "all" ? v : other);

/** Last fetch time for this request, if it is recent enough that fetching again would only repeat itself. */
export function freshFetch(scope: Scope, period: Period): string | null {
  const at = getDB().newsFetched?.[`${scope}:${period}:${istDay()}`];
  return at && Date.now() - new Date(at).getTime() < 90 * 60_000 ? at : null;
}

/** Put a story's questions in the normal bank, under Current Affairs, and note them on the story. */
function saveQuestions(item: NewsItem, mcqs: z.infer<typeof StoryOut>["mcqs"]): string[] {
  const raw = mcqs.map((m) => ({
    question: m.question,
    options: m.options,
    answer_index: m.answer_index,
    answer_source: "solved" as const,
    explanation: m.explanation,
    subject: "Current Affairs",
    topic: item.category,
    difficulty: m.difficulty,
    exam: "",
    year: 0,
    source_label: `Current affairs, ${item.date}`,
  }));
  const qs = normalizeExtracted(raw, {}, { source: "web", docId: null, sourceName: item.title, sourceUrl: item.sources[0]?.url ?? null }).map((q) => ({ ...q, newsId: item.id }));
  const ids = addQuestions(qs).added.map((q) => q.id);
  item.questionIds = [...item.questionIds, ...ids];
  return ids;
}

export interface NewsResult {
  stories: number;
  questions: number;
  skipped: number;
}

interface Note {
  ref: number;
  date: string;
  head: string;
  text: string;
  sources: { title: string; url: string }[];
}

/** Read the newspaper feeds, let the AI choose the stories that matter, then read those articles. */
async function notesFromFeeds(scope: Scope, period: Period, target: number, emit: (m: string) => void): Promise<Note[]> {
  emit("Reading the newspaper feeds…");
  const feeds = await Promise.all(
    FEEDS[scope].map(async (f) => {
      try {
        return parseFeed(await getText(f.url, 12_000), f.publisher);
      } catch {
        return [] as Entry[];
      }
    }),
  );
  const since = Date.now() - (period === "today" ? 36 * 3600_000 : 7 * 86400_000);
  const clusters = cluster(feeds.flat().filter((e) => e.at >= since && e.at <= Date.now() + 3600_000).sort((a, b) => b.at - a.at)).slice(0, 70);
  if (clusters.length < 3) return [];

  emit(`Found ${clusters.length} stories. Choosing the ones that matter for exams…`);
  let chosen: Cluster[] = [];
  try {
    const list = clusters.map((c, i) => `${i + 1}. ${c.head.title}${c.head.desc ? ` — ${c.head.desc.slice(0, 110)}` : ""}${c.papers.length > 1 ? ` [${c.papers.length} papers]` : ""}`).join("\n");
    const res = await generateStructured({ system: pickSystem(scope), prompt: `Pick the ${target} best stories.\n\n${list}`, schema: PickOut, maxTokens: 2000 });
    const seen = new Set<number>();
    for (const n of res.data?.picks ?? []) {
      if (Number.isInteger(n) && n >= 1 && n <= clusters.length && !seen.has(n)) {
        seen.add(n);
        chosen.push(clusters[n - 1]);
      }
    }
  } catch (e) {
    // Quota or network trouble on the choosing step should not stop the whole fetch: the most widely reported stories are a fair fallback.
    if (/API key|rejected/i.test(e instanceof Error ? e.message : "")) throw e;
  }
  if (chosen.length < 3) chosen = clusters.slice(0, target);
  chosen = chosen.slice(0, target);

  emit(`Reading ${chosen.length} articles…`);
  const texts = await pool(chosen, 5, (c) => articleText(c.head.link));
  return chosen.map((c, i) => ({
    ref: i + 1,
    date: istDay(new Date(c.head.at)),
    head: c.head.title,
    text: (texts[i].length > 300 ? texts[i] : `${c.head.desc}\n${texts[i]}`).trim().slice(0, 3500),
    sources: c.papers.slice(0, 3).map((p) => ({ title: p.publisher, url: p.link })),
  }));
}

/** Backup when the feeds cannot be read: ask the AI to search the web (needs Google Search or Claude web search quota). */
async function notesFromSearch(scope: Scope, period: Period, target: number, emit: (m: string) => void): Promise<Note[]> {
  const today = istDay();
  const from = period === "today" ? today : addDays(today, -6);
  emit("Searching the news…");
  const found = await research({
    system: RESEARCH_SYSTEM,
    prompt: `Today is ${today} in India. Find the ${target} most important news stories from ${from} to ${today} about ${SCOPE_TEXT[scope]}.`,
    onStatus: (m) => emit(m),
  });
  const sources = found.sources.slice(0, 5);
  return found.text
    .split(/^###\s+/m)
    .slice(1)
    .map((b, i) => {
      const [head = "", ...rest] = b.trim().split("\n");
      const parts = head.split("|").map((x) => x.trim());
      return { ref: i + 1, date: parts[0] || today, head: parts[parts.length - 1] || head, text: rest.join("\n").trim(), sources };
    })
    .filter((n) => n.text.length > 40);
}

/**
 * Fetch the news with the AI agent: read the newspaper feeds, pick the stories that matter, read the articles, and
 * write study notes and questions (4 stories at a time, so a long answer is never cut off).
 */
export async function fetchNews(scope: Scope, period: Period, emit: (message: string) => void): Promise<NewsResult> {
  const today = istDay();
  const target = period === "today" ? 8 : 12;

  let notes = await notesFromFeeds(scope, period, target, emit);
  if (notes.length < 3) notes = await notesFromSearch(scope, period, target, emit);
  if (!notes.length) throw new Error("No news stories were found for this period. Try again a little later.");
  const byRef = new Map(notes.map((n) => [n.ref, n]));

  emit(`Writing study notes and questions for ${notes.length} stories…`);
  const block = (n: Note) => `### ${n.ref} | ${n.date} | ${n.head}\n${n.text}\nSource: ${n.sources.map((s) => s.title).join(", ")}`;
  // If an answer comes back cut off or unreadable, write the stories again in smaller groups instead of losing them.
  const write = async (batch: Note[]): Promise<z.infer<typeof StoryOut>[]> => {
    const res = await generateStructured({
      system: WRITE_SYSTEM,
      prompt: `Articles:\n\n${batch.map(block).join("\n\n")}`,
      schema: NewsOut,
      maxTokens: 16000,
    });
    if (res.data) return res.data.stories;
    if (batch.length < 2) return [];
    const half = Math.ceil(batch.length / 2);
    return [...(await write(batch.slice(0, half))), ...(await write(batch.slice(half)))];
  };
  const batches: Note[][] = [];
  for (let i = 0; i < notes.length; i += 4) batches.push(notes.slice(i, i + 4));
  const written = await pool(batches, 2, write);

  const recent = (getDB().news ?? []).filter((n) => n.scope === scope && n.date >= addDays(today, -30));
  const now = new Date().toISOString();
  const items: { item: NewsItem; mcqs: z.infer<typeof StoryOut>["mcqs"] }[] = [];
  let skipped = 0;
  for (const s of written.flat()) {
    const title = s.title.trim();
    const note = byRef.get(s.ref);
    if (!title || !s.body.trim() || !note) continue;
    if ([...recent, ...items.map((x) => x.item)].some((n) => sameStory(n.title, title))) {
      skipped++;
      continue;
    }
    const day = /^\d{4}-\d{2}-\d{2}$/.test(note.date) && note.date <= today ? note.date : today;
    items.push({
      mcqs: s.mcqs,
      item: {
        id: uid(),
        date: day,
        scope,
        category: s.category,
        title,
        summary: s.summary.trim(),
        body: s.body.trim(),
        points: s.points.map((p) => p.trim()).filter(Boolean).slice(0, 6),
        whyItMatters: s.why_it_matters.trim(),
        sources: note.sources,
        questionIds: [],
        fetchedAt: now,
      },
    });
  }

  // Save each story with its questions. The questions go into the normal bank, under Current Affairs.
  let questions = 0;
  for (const { item, mcqs } of items) {
    const added = saveQuestions(item, mcqs);
    questions += added.length;
  }
  mutate((db) => {
    db.news = [...(db.news ?? []), ...items.map((x) => x.item)];
    db.newsFetched = { ...(db.newsFetched ?? {}), [`${scope}:${period}:${today}`]: now };
  });
  return { stories: items.length, questions, skipped };
}

const MoreOut = z.object({ stories: z.array(StoryOut.pick({ ref: true, mcqs: true })) });

/** Write new questions about stories already saved. Returns the ids of the ones added. */
export async function moreQuestions(stories: NewsItem[]): Promise<string[]> {
  const texts = new Map(getDB().questions.filter((q) => q.newsId).map((q) => [q.id, q.text]));
  const each = Math.max(1, Math.ceil(10 / stories.length));
  const res = await generateStructured({
    system: `You write multiple-choice questions for Indian government-exam students from news stories.
Use ONLY facts in the story you are given, never facts from memory. For each story return its ref and its mcqs. Every question has exactly four options and one correct answer, answer_index is 0-based, with a one or two sentence explanation and a mix of difficulties. Do not put the answer in the question, and do not repeat or reword a question the story already has.`,
    prompt: `Write ${each} new questions for each story.\n\n${stories
      .map((n, i) => `### ${i + 1} | ${n.date} | ${n.title}\n${n.body}\nFacts: ${n.points.join(" ")}\nQuestions it already has:\n${n.questionIds.map((id) => texts.get(id)).filter(Boolean).map((t) => `- ${t}`).join("\n") || "- none"}`)
      .join("\n\n")}`,
    schema: MoreOut,
    maxTokens: 16000,
  });
  const made: string[] = [];
  for (const s of res.data?.stories ?? []) {
    const n = stories[s.ref - 1];
    if (n) made.push(...saveQuestions(n, s.mcqs.slice(0, each)));
  }
  return made;
}
