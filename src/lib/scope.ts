import { AsyncLocalStorage } from "node:async_hooks";

/**
 * Whose data the current request is allowed to touch. Every route and page runs inside runAs(userId, ...),
 * so the data layer can never be reached without a signed-in user. Kept on globalThis because Next can
 * load this module more than once (route bundles vs page bundles).
 */
const g = globalThis as unknown as { __scope?: AsyncLocalStorage<string> };
const als = (g.__scope ??= new AsyncLocalStorage<string>());

export const runAs = <T>(userId: string, fn: () => T): T => als.run(userId, fn);

export function currentUserId(): string {
  const id = als.getStore();
  if (!id) throw new Error("No signed-in user for this request.");
  return id;
}
