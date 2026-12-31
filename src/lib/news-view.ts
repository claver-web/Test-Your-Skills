import { getDB, visibleQuestions } from "./db";
import { firstDay, istDay } from "./news";
import type { NewsItem, Session } from "./types";

/** What the Current Affairs page shows. The website and the phone app both use this. */
export type Period = "today" | "week" | "all";
const PAGE_SIZE = 20;

export interface Story extends Pick<NewsItem, "id" | "date" | "scope" | "category" | "title" | "summary" | "points" | "fetchedAt"> {
  questions: number;
  saved: boolean;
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

export function newsPage({ scope, period, page, saved }: { scope: "india" | "world"; period: Period; page: number; saved?: boolean }) {
  const db = getDB();
  const news = db.news ?? [];
  const keep = new Set(db.savedNews ?? []);
  const from = firstDay(period);
  const all = news.filter((n) => (saved ? keep.has(n.id) : n.scope === scope && n.date >= from)).sort((a, b) => b.date.localeCompare(a.date) || b.fetchedAt.localeCompare(a.fetchedAt));
  const items = all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map(
    (n): Story => ({ id: n.id, date: n.date, scope: n.scope, category: n.category, title: n.title, summary: n.summary, points: n.points, fetchedAt: n.fetchedAt, questions: n.questionIds.length, saved: keep.has(n.id) }),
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
    tests,
    activity,
  };
}
