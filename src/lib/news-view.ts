import { getDB, visibleQuestions } from "./db";
import { firstDay, istDay } from "./news";
import type { NewsItem, Session } from "./types";

/** What the Current Affairs page shows. The website and the phone app both use this. */
export type Period = "today" | "week" | "all";
const PAGE_SIZE = 20;

export interface Story extends Pick<NewsItem, "id" | "date" | "scope" | "category" | "title" | "summary" | "points" | "fetchedAt"> {
  questions: number;
  saved: boolean;
  /** Minutes to read it, at an easy pace. */
  minutes: number;
}
export interface NewsTest {
  id: string;
  title: string;
  at: string;
  finished: boolean;
  right: number;
  total: number;
}
export type Activity = { kind: "fetch"; at: string; scope: "india" | "world"; stories: number } | { kind: "test"; at: string; id: string; title: string; right: number; total: number };

export function newsPage({ scope, period, page, saved, category, search }: { scope: "india" | "world"; period: Period; page: number; saved?: boolean; category?: string; search?: string }) {
  const db = getDB();
  const news = db.news ?? [];
  const keep = new Set(db.savedNews ?? []);
  const from = firstDay(period);
  const inView = news.filter((n) => (saved ? keep.has(n.id) : n.scope === scope && n.date >= from));
  const words = (search ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (n: NewsItem) => (!category || n.category === category) && words.every((w) => `${n.title} ${n.summary} ${n.category} ${n.points.join(" ")}`.toLowerCase().includes(w));
  const all = inView.filter(matches).sort((a, b) => b.date.localeCompare(a.date) || b.fetchedAt.localeCompare(a.fetchedAt));
  const items = all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map(
    (n): Story => ({ id: n.id, date: n.date, scope: n.scope, category: n.category, title: n.title, summary: n.summary, points: n.points, fetchedAt: n.fetchedAt, questions: n.questionIds.length, saved: keep.has(n.id), minutes: Math.max(1, Math.round(`${n.body} ${n.points.join(" ")}`.split(/\s+/).length / 150)) }),
  );

  // A test uses the stories on show. When they have too few questions, it uses everything there is on current affairs.
  const affairs = new Map(visibleQuestions(db).filter((q) => q.subject === "Current Affairs").map((q) => [q.id, q]));
  const shown = all.flatMap((n) => n.questionIds).filter((id) => affairs.has(id));
  const testIds = (shown.length >= 10 ? shown : [...new Set([...shown, ...affairs.keys()])]).slice(0, 200);

  const right = (s: Session) => s.questionIds.filter((id) => s.answers[id]?.selected === affairs.get(id)?.answerIndex).length;
  const tests: NewsTest[] = db.sessions
    .filter((s) => s.questionIds.length > 0 && s.questionIds.every((id) => affairs.has(id)))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 30)
    .map((s) => ({ id: s.id, title: s.title, at: s.finishedAt ?? s.createdAt, finished: !!s.finishedAt, right: right(s), total: s.questionIds.length }));

  const fetches = new Map<string, Extract<Activity, { kind: "fetch" }>>();
  for (const n of news) {
    const key = `${n.fetchedAt}|${n.scope}`;
    const seen = fetches.get(key);
    if (seen) seen.stories++;
    else fetches.set(key, { kind: "fetch", at: n.fetchedAt, scope: n.scope, stories: 1 });
  }
  const activity: Activity[] = [...fetches.values(), ...tests.filter((t) => t.finished).map(({ id, title, at, right, total }): Activity => ({ kind: "test", id, title, at, right, total }))].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 20);

  return {
    items,
    total: all.length,
    pages: Math.max(1, Math.ceil(all.length / PAGE_SIZE)),
    page,
    today: istDay(),
    /** Older versions of the phone app practise these. */
    recentQuestionIds: all.slice(0, 15).flatMap((n) => n.questionIds),
    testIds,
    /** The first question of the quiz, to show what it is like. */
    sample: ((q) => q && { text: q.text, options: q.options })(affairs.get(testIds[0] ?? "")) ?? null,
    /** Categories that have stories here, the fullest first. */
    categories: [...inView.reduce((m, n) => m.set(n.category, (m.get(n.category) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count })),
    /** Months that have stories from this side, as YYYY-MM, newest first. */
    months: [...new Set(news.filter((n) => n.scope === scope).map((n) => n.date.slice(0, 7)))].sort().reverse(),
    tests,
    activity,
  };
}

/** Everything from one month, for the digest that can be saved as a PDF. */
export function newsDigest(scope: "india" | "world", month: string) {
  const db = getDB();
  const byId = new Map(db.questions.map((q) => [q.id, q]));
  const stories = (db.news ?? []).filter((n) => n.scope === scope && n.date.startsWith(month)).sort((a, b) => a.date.localeCompare(b.date));
  return { stories, questions: stories.flatMap((n) => n.questionIds).map((id) => byId.get(id)).filter((q) => q !== undefined).slice(0, 100) };
}
