import { cachedAccount } from "./accounts";
import { currentUserId, pendingCatalog } from "./scope";
import type { Access, DB, Question } from "./types";

/**
 * Sharing: every MCQ a signed-in user adds (from a PDF or sheet, or written by the AI) also goes into the question bank
 * in PostgreSQL (see catalog.ts), under its subject and topic. Changes are collected here during a request and written
 * together with the user's own data by flushPersistence().
 */

/** Questions written from a news story depend on that story, which only the owner has, so they stay private. */
export const isShareable = (q: Pick<Question, "newsId">) => !q.newsId;

/** Name shown next to a community question: the first name only. */
export function ownerLabel(): { ownerId: string; ownerName: string } {
  const id = currentUserId();
  return { ownerId: id, ownerName: cachedAccount(id)?.name?.trim().split(/\s+/)[0] || "A student" };
}

/** Add questions to the bank. Ones whose text and options are already there are skipped when saving. */
export function contribute(items: Question[]): void {
  pendingCatalog().add.push(...items.filter((q) => q.community && isShareable(q)));
}

/** Take the signed-in account's questions out of the bank. `anyOwner` is for the site owner, who may remove any. */
export function retract(ids: Iterable<string>, anyOwner = false): void {
  const gone = [...ids];
  if (gone.length) pendingCatalog().hide.push({ ids: gone, anyOwner });
}

/** The signed-in account's categories with how many questions each holds and who may practise them. */
export function myCategories(db: DB): { subject: string; count: number; access: Access }[] {
  const me = currentUserId();
  const m = new Map<string, number>();
  for (const q of db.questions) if (q.community?.ownerId === me) m.set(q.subject, (m.get(q.subject) ?? 0) + 1);
  return [...m].map(([subject, count]) => ({ subject, count, access: "free" as const })).sort((a, b) => b.count - a.count);
}
