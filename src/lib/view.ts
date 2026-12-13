import type { CardQuestion } from "@/components/question-card";
import { currentUserId } from "./scope";
import { filterQuestions, getDB, getFacets, parseFilters } from "./db";

type SP = Record<string, string | string[] | undefined>;

/** Shared server-side query used by the Library and Study pages. */
export function queryQuestions(sp: SP, pageSize: number) {
  const db = getDB();
  const filters = parseFilters(sp);
  const all = filterQuestions(db, filters);
  const rawPage = Array.isArray(sp.page) ? sp.page[0] : sp.page;
  const pages = Math.max(1, Math.ceil(all.length / pageSize));
  const page = Math.min(pages, Math.max(1, Number(rawPage) || 1));
  const bm = new Set(db.bookmarks);
  const items: CardQuestion[] = all.slice((page - 1) * pageSize, page * pageSize).map((q) => ({
    id: q.id,
    text: q.text,
    options: q.options,
    answerIndex: q.answerIndex,
    explanation: q.explanation,
    subject: q.subject,
    topic: q.topic,
    difficulty: q.difficulty,
    exam: q.exam,
    year: q.year,
    source: q.source,
    sourceName: q.sourceName,
    sourceUrl: q.sourceUrl,
    addedBy: q.community && q.community.ownerId !== currentUserId() ? q.community.ownerName : undefined,
    access: q.community?.access,
    answerFromSource: q.answerFromSource,
    bookmarked: bm.has(q.id),
    note: db.notes[q.id] ?? "",
  }));
  const flat = (k: string) => {
    const v = sp[k];
    return Array.isArray(v) ? v[0] : v;
  };
  const params: Record<string, string | undefined> = {};
  for (const k of ["exam", "subject", "topic", "difficulty", "year", "q", "bookmarked", "source", "docId"]) params[k] = flat(k);
  return { db, filters, total: all.length, page, pages, items, facets: getFacets(db), params };
}

/** Turn the active filter params into a /practice URL. */
export function practiceHref(params: Record<string, string | undefined>) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
  const s = sp.toString();
  return s ? `/practice?${s}` : "/practice";
}
