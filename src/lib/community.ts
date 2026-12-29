import { cachedAccount } from "./accounts";
import { getDB, mutate } from "./db";
import { getAppState, setAppState } from "./persistence";
import { currentUserId } from "./scope";
import type { Access, DB, Question } from "./types";

/**
 * The community pool: every MCQ any signed-in user adds (uploaded PDF or sheet, or written by the AI) is also
 * saved here in PostgreSQL, with its category (exam, subject, topic, difficulty) and its explanation.
 * syncCommunity() copies the pool into each account's own question bank, so practice, tests, progress and
 * bookmarks work on community questions exactly like on the account's own.
 */
interface Pool {
  catalogVersion?: number;
  version: number;
  questions: Question[];
}

export const COMMUNITY_DOC_ID = "community";
const MAX_POOL = 50_000;

function read(): Pool {
  const pool = getAppState<Pool>("community", { version: 0, questions: [], catalogVersion: 1 });
  return pool;
}

function write(pool: Pool) {
  setAppState("community", pool);
}

/** Questions written from a news story depend on that story, which only the owner has, so they stay private. */
export const isShareable = (q: Pick<Question, "newsId">) => !q.newsId;

export function catalogQuestions(): readonly Question[] {
  return read().questions;
}

/** Name shown next to a community question: the first name only. */
export function ownerLabel(): { ownerId: string; ownerName: string } {
  const id = currentUserId();
  return { ownerId: id, ownerName: cachedAccount(id)?.name?.trim().split(/\s+/)[0] || "A student" };
}

/** Add questions to the pool. Skips ones whose text and options are already there. */
export function contribute(items: Question[]): void {
  const fresh = items.filter((q) => q.community && isShareable(q));
  if (!fresh.length) return;
  const pool = read();
  const seen = new Set(pool.questions.map((q) => q.hash));
  const add = fresh.filter((q) => !seen.has(q.hash)).slice(0, Math.max(0, MAX_POOL - pool.questions.length));
  if (!add.length) return;
  write({ ...pool, version: pool.version + 1, questions: [...pool.questions, ...add.map((q) => ({ ...q, docId: COMMUNITY_DOC_ID }))] });
}

/** The signed-in account's categories with how many questions each holds and who may practise them. */
export function myCategories(db: DB): { subject: string; count: number; access: Access }[] {
  const me = currentUserId();
  const m = new Map<string, number>();
  for (const q of db.questions) if (q.community?.ownerId === me) m.set(q.subject, (m.get(q.subject) ?? 0) + 1);
  return [...m].map(([subject, count]) => ({ subject, count, access: "free" as const })).sort((a, b) => b.count - a.count);
}

/** Take questions out of the pool (their owner deleted them). Other accounts lose them on their next sync. */
export function retract(ids: Iterable<string>): void {
  const gone = new Set(ids);
  if (!gone.size) return;
  const pool = read();
  const keep = pool.questions.filter((q) => !gone.has(q.id) || q.community?.ownerId !== currentUserId());
  if (keep.length === pool.questions.length) return;
  write({ ...pool, version: pool.version + 1, questions: keep });
}

/** Remove questions from one account's data, with everything that points at them. */
function dropFrom(d: DB, drop: Set<string>) {
  if (!drop.size) return;
  d.questions = d.questions.filter((q) => !drop.has(q.id));
  d.attempts = d.attempts.filter((a) => !drop.has(a.questionId));
  d.bookmarks = d.bookmarks.filter((b) => !drop.has(b));
  for (const k of drop) delete d.notes[k];
  for (const s of d.sessions) s.questionIds = s.questionIds.filter((q) => !drop.has(q));
  d.sessions = d.sessions.filter((s) => s.questionIds.length > 0);
}

/** Bring the signed-in account up to date with the community pool. Writes nothing when it is already current. */
export function syncCommunity(): void {
  const pool = read();
  const sig = `catalog:${pool.version}`;
  if ((getDB().communitySig ?? "") === sig) return;

  mutate((d) => {
    const inPool = new Set(pool.questions.map((q) => q.id));
    // Questions another account removed.
    dropFrom(d, new Set(d.questions.filter((q) => q.docId === COMMUNITY_DOC_ID && !inPool.has(q.id)).map((q) => q.id)));

    // Apply catalog attribution to existing uploads without changing question IDs.
    const byId = new Map(pool.questions.map((q) => [q.id, q]));
    for (const q of d.questions) {
      const p = byId.get(q.id);
      if (p) q.community = p.community;
    }

    const have = new Set(d.questions.map((q) => q.id));
    const hashes = new Set(d.questions.map((q) => q.hash));
    for (const q of pool.questions) {
      if (have.has(q.id) || hashes.has(q.hash)) continue;
      d.questions.push({ ...q, docId: COMMUNITY_DOC_ID });
    }

    let doc = d.documents.find((x) => x.id === COMMUNITY_DOC_ID);
    const count = d.questions.filter((q) => q.docId === COMMUNITY_DOC_ID).length;
    if (!doc && count) {
      doc = { id: COMMUNITY_DOC_ID, name: "Community MCQs", pages: 0, questionCount: 0, method: "sheet", uploadedAt: new Date().toISOString(), community: true };
      d.documents.push(doc);
    }
    if (doc) doc.questionCount = count;
    if (doc && !count) d.documents = d.documents.filter((x) => x.id !== COMMUNITY_DOC_ID);
    d.communitySig = sig;
  });
}
