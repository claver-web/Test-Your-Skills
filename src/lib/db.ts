import crypto from "node:crypto";
import { contribute, isShareable, ownerLabel } from "./community";
import { isCatalogDoc, withCatalog } from "./catalog";
import { emptyLearn } from "./learn-types";
import { currentUserDB, currentUserId, markCurrentUserDBDirty, setCurrentUserDB } from "./scope";
import type { DB, Question, QuestionFilters } from "./types";

const empty = (): DB => ({
  version: 1,
  questions: [],
  documents: [],
  attempts: [],
  sessions: [],
  bookmarks: [],
  notes: {},
  learn: emptyLearn(),
  settings: { agentQuestions: false },
  news: [],
  newsFetched: {},
});

/** Per-request PostgreSQL JSONB state for the signed-in user. */
function load(): DB {
  const db = currentUserDB();
  if (db) return db;
  throw new Error("User data was not initialized. Run the authenticated request scope first.");
}

export function getDB(): DB {
  return load();
}

/** Run a mutation against the DB and persist atomically. */
export function mutate<T>(fn: (db: DB) => T): T {
  const db = load();
  const result = fn(db);
  markCurrentUserDBDirty();
  return result;
}

export function hydrateUserDB(userId: string, value: DB | null | undefined, revision: number, exists: boolean, bank?: readonly Question[]): void {
  const parsed = value ?? empty();
  setCurrentUserDB(userId, {
    ...empty(),
    ...parsed,
    questions: withCatalog(parsed.questions ?? [], bank),
    documents: (parsed.documents ?? []).filter((d) => !d.community),
    learn: { ...emptyLearn(), ...(parsed.learn ?? {}) },
    settings: { ...empty().settings, ...(parsed.settings ?? {}) },
  }, revision, exists);
}

export const uid = () => crypto.randomUUID();

export function questionHash(text: string, options: string[]): string {
  const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  return crypto
    .createHash("sha1")
    .update(norm(text) + "|" + options.map(norm).sort().join("|"))
    .digest("hex");
}

/**
 * Questions students are allowed to see. Agent-made questions (AI-generated from a PDF, or found on
 * the web) stay hidden unless the agent option is switched on, so by default it is PDF MCQs only.
 * Community questions (added by any account and shared with everyone) are always shown.
 */
export function visibleQuestions(db: DB): Question[] {
  // Questions written from news stories are always shown: fetching the news is an explicit request for them.
  const open = db.questions;
  return db.settings.agentQuestions ? open : open.filter((q) => q.source === "pdf" || !!q.newsId || !!q.community);
}

export function filterQuestions(db: DB, f: QuestionFilters): Question[] {
  const bm = f.bookmarked ? new Set(db.bookmarks) : null;
  const q = f.q?.toLowerCase().trim();
  return visibleQuestions(db).filter((x) => {
    if (f.exam && x.exam !== f.exam) return false;
    if (f.subject && x.subject !== f.subject) return false;
    if (f.subjects?.length && !f.subjects.includes(x.subject)) return false;
    if (f.topic && x.topic !== f.topic) return false;
    if (f.difficulty && x.difficulty !== f.difficulty) return false;
    if (f.year && x.year !== f.year) return false;
    if (f.docId && x.docId !== f.docId) return false;
    if (f.source && x.source !== f.source) return false;
    if (bm && !bm.has(x.id)) return false;
    if (
      q &&
      !(
        x.text.toLowerCase().includes(q) ||
        x.topic.toLowerCase().includes(q) ||
        x.options.some((o) => o.toLowerCase().includes(q))
      )
    )
      return false;
    return true;
  });
}

export function parseFilters(
  sp: URLSearchParams | Record<string, string | string[] | undefined>,
): QuestionFilters {
  const get = (k: string) => {
    const v = sp instanceof URLSearchParams ? sp.get(k) : sp[k];
    const s = Array.isArray(v) ? v[0] : v;
    return s && s.trim() ? s.trim() : undefined;
  };
  const year = get("year");
  const many = sp instanceof URLSearchParams ? sp.getAll("subjects") : [sp.subjects ?? []].flat();
  return {
    subjects: many.length ? many : undefined,
    exam: get("exam"),
    subject: get("subject"),
    topic: get("topic"),
    difficulty: get("difficulty"),
    year: year && /^\d{4}$/.test(year) ? Number(year) : undefined,
    docId: get("docId"),
    source: get("source"),
    bookmarked: get("bookmarked") === "1",
    q: get("q"),
  };
}

export interface Facets {
  exams: { value: string; count: number }[];
  subjects: { value: string; count: number }[];
  topics: { value: string; subject: string; count: number }[];
  years: { value: number; count: number }[];
  difficulties: { value: string; count: number }[];
  total: number;
}

export function getFacets(db: DB, within?: QuestionFilters): Facets {
  const qs = within ? filterQuestions(db, within) : visibleQuestions(db);
  const count = <K extends string | number>(keys: K[]) => {
    const m = new Map<K, number>();
    keys.forEach((k) => m.set(k, (m.get(k) ?? 0) + 1));
    return [...m.entries()].map(([value, count]) => ({ value, count }));
  };
  const topicMap = new Map<string, { value: string; subject: string; count: number }>();
  for (const q of qs) {
    const key = q.subject + "::" + q.topic;
    const cur = topicMap.get(key);
    if (cur) cur.count++;
    else topicMap.set(key, { value: q.topic, subject: q.subject, count: 1 });
  }
  return {
    exams: count(qs.map((q) => q.exam).filter((x): x is string => !!x)).sort((a, b) => b.count - a.count),
    subjects: count(qs.map((q) => q.subject)).sort((a, b) => b.count - a.count),
    topics: [...topicMap.values()].sort((a, b) => b.count - a.count),
    years: count(qs.map((q) => q.year).filter((x): x is number => !!x)).sort((a, b) => b.value - a.value),
    difficulties: count(qs.map((q) => q.difficulty)),
    total: qs.length,
  };
}

/** The subject list for Practice. Reasoning is always there, because the app can make those questions itself. */
export function practiceFacets(db: DB): Facets {
  const f = getFacets(db);
  const subjects = f.subjects.filter((s) => s.value !== "Reasoning");
  const count = Math.max(200, f.subjects.find((s) => s.value === "Reasoning")?.count ?? 0);
  return { ...f, subjects: [...subjects, { value: "Reasoning", count }].sort((a, b) => b.count - a.count) };
}

/** Insert questions, skipping duplicates. Returns counts. */
/** Save questions for this account only, without sharing them. Used for ones made on the spot for a mock test. */
export function addPrivate(items: Omit<Question, "id" | "hash" | "createdAt">[]): Question[] {
  return mutate((db) => {
    const made = items.map((it) => ({ ...it, id: uid(), hash: questionHash(it.text, it.options), createdAt: new Date().toISOString() }));
    db.questions.push(...made);
    return made;
  });
}

const MAX_OWN_QUESTIONS = 20_000;
const fits = (q: Pick<Question, "text" | "options" | "explanation">) =>
  q.text.length <= 4000 && q.explanation.length <= 6000 && q.options.every((o) => o.length <= 1000);

export function addQuestions(items: Omit<Question, "id" | "hash" | "createdAt">[], { share = true } = {}): {
  added: Question[];
  duplicates: number;
} {
  const owner = ownerLabel();
  return mutate((db) => {
    const seen = new Set(db.questions.map((q) => q.hash));
    const added: Question[] = [];
    let duplicates = 0;
    let room = MAX_OWN_QUESTIONS - db.questions.filter((q) => !isCatalogDoc(q.docId)).length;
    for (const it of items) {
      if (!fits(it)) continue;
      if (room <= 0) break;
      const hash = questionHash(it.text, it.options);
      if (seen.has(hash)) {
        duplicates++;
        continue;
      }
      seen.add(hash);
      const q: Question = { ...it, id: uid(), hash, createdAt: new Date().toISOString() };
      // Every question an account adds goes to the community pool, so every other account can practise it too.
      if (share && isShareable(q)) q.community = { ...owner, access: "free" };
      db.questions.push(q);
      added.push(q);
      room--;
    }
    contribute(added);
    return { added, duplicates };
  });
}
