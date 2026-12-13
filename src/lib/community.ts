import fs from "node:fs";
import path from "node:path";
import { DATA_DIR, writeFileAtomic } from "./data-dir";
import { getAccount, listAccounts, userFile } from "./accounts";
import { getDB, mutate } from "./db";
import { currentUserId } from "./scope";
import type { Access, DB, Question } from "./types";

/**
 * The community pool: every MCQ any signed-in user adds (uploaded PDF or sheet, or written by the AI) is also
 * saved here, in data/community.json, with its category (exam, subject, topic, difficulty) and its explanation.
 * syncCommunity() copies the pool into each account's own question bank, so practice, tests, progress and
 * bookmarks work on community questions exactly like on the account's own.
 */
interface Pool {
  catalogVersion?: number;
  version: number;
  questions: Question[];
}

export const COMMUNITY_DOC_ID = "community";
const FILE = path.join(DATA_DIR, "community.json");
const g = globalThis as unknown as { __community?: { mtime: number; pool: Pool } };

function read(): Pool {
  const mtime = fs.statSync(FILE, { throwIfNoEntry: false })?.mtimeMs;
  if (mtime !== undefined && g.__community?.mtime === mtime) return g.__community.pool;
  const pool: Pool = mtime === undefined
    ? { version: 0, questions: [] }
    : JSON.parse(fs.readFileSync(FILE, "utf8"));

  // Import original questions once, including accounts that have not signed in since the upgrade.
  if (pool.catalogVersion !== 1) {
    const questions = new Map<string, Question>();
    function include(q: Question, ownerId: string, ownerName: string) {
      if (!isShareable(q) || questions.has(q.hash)) return;
      questions.set(q.hash, { ...q, docId: COMMUNITY_DOC_ID, community: { ownerId, ownerName, access: "free" } });
    }
    for (const q of pool.questions) {
      if (q.community) include(q, q.community.ownerId, q.community.ownerName);
    }
    for (const account of listAccounts()) {
      const file = userFile(account.id);
      if (!fs.existsSync(file)) continue;
      const db: DB = JSON.parse(fs.readFileSync(file, "utf8"));
      for (const q of db.questions) {
        if (q.docId === COMMUNITY_DOC_ID || q.docId?.startsWith("shared-")) continue;
        include(q, account.id, account.name);
      }
    }
    pool.questions = [...questions.values()];
    pool.catalogVersion = 1;
    pool.version++;
    write(pool);
    return pool;
  }
  if (mtime !== undefined) g.__community = { mtime, pool };
  return pool;
}

function write(pool: Pool) {
  writeFileAtomic(FILE, JSON.stringify(pool));
  g.__community = undefined;
}

/** Questions written from a news story depend on that story, which only the owner has, so they stay private. */
export const isShareable = (q: Pick<Question, "newsId">) => !q.newsId;

export function catalogQuestions(): readonly Question[] {
  return read().questions;
}

/** Name shown next to a community question. */
export function ownerLabel(): { ownerId: string; ownerName: string } {
  const id = currentUserId();
  return { ownerId: id, ownerName: getAccount(id)?.name?.trim() || "A student" };
}

/** Add questions to the pool. Skips ones whose text and options are already there. */
export function contribute(items: Question[]): void {
  const fresh = items.filter((q) => q.community && isShareable(q));
  if (!fresh.length) return;
  const pool = read();
  const seen = new Set(pool.questions.map((q) => q.hash));
  const add = fresh.filter((q) => !seen.has(q.hash));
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
