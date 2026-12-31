import { AsyncLocalStorage } from "node:async_hooks";
import type { CatalogChanges } from "./catalog";
import type { DB } from "./types";

/**
 * Whose data the current request is allowed to touch. Every route and page runs inside runAs(userId, ...),
 * so the data layer can never be reached without a signed-in user. Kept on globalThis because Next can
 * load this module more than once (route bundles vs page bundles).
 */
interface RequestScope {
  userId: string;
  db?: DB;
  dbDirty?: boolean;
  dbGeneration: number;
  dbRevision: number;
  dbExists: boolean;
  /** Visible bank questions that were counted but not loaded (see initializeQuick). */
  unloaded?: number;
  /** Questions to add to or take out of the shared bank when the request ends. */
  catalog: CatalogChanges;
  appStates: Map<string, { value: unknown; revision: number; exists: boolean; dirty: boolean }>;
}

const g = globalThis as unknown as { __scope?: AsyncLocalStorage<RequestScope> };
const als = (g.__scope ??= new AsyncLocalStorage<RequestScope>());

export const runAs = <T>(userId: string, fn: () => T): T =>
  als.run({ userId, dbGeneration: 0, dbRevision: 0, dbExists: false, catalog: { add: [], hide: [] }, appStates: new Map() }, fn);

export function currentUserId(): string {
  const scope = als.getStore();
  if (!scope) throw new Error("No signed-in user for this request.");
  return scope.userId;
}

export function setCurrentUserDB(userId: string, db: DB, revision: number, exists: boolean): void {
  const scope = als.getStore();
  if (!scope || scope.userId !== userId) throw new Error("Cannot attach data outside its signed-in request.");
  scope.db = db;
  scope.dbDirty = false;
  scope.dbRevision = revision;
  scope.dbExists = exists;
}

export const setUnloadedQuestions = (n: number): void => {
  const scope = als.getStore();
  if (scope) scope.unloaded = n;
};
export const unloadedQuestions = (): number => als.getStore()?.unloaded ?? 0;

export function pendingCatalog(): CatalogChanges {
  const scope = als.getStore();
  if (!scope) throw new Error("No signed-in user for this request.");
  return scope.catalog;
}

/** Hand over the collected changes and start a new collection. */
export function takePendingCatalog(): CatalogChanges {
  const taken = pendingCatalog();
  als.getStore()!.catalog = { add: [], hide: [] };
  return taken;
}

export function currentUserDB(): DB | undefined {
  return als.getStore()?.db;
}

export function markCurrentUserDBDirty(): void {
  const scope = als.getStore();
  if (!scope?.db) throw new Error("User data was not initialized for this request.");
  scope.dbDirty = true;
  scope.dbGeneration++;
}

export function currentUserDBIsDirty(): boolean {
  return als.getStore()?.dbDirty ?? false;
}

export function markCurrentUserDBSaved(generation: number): void {
  const scope = als.getStore();
  if (scope) {
    if (scope.dbGeneration === generation) scope.dbDirty = false;
    scope.dbRevision++;
    scope.dbExists = true;
  }
}

export function currentUserDBGeneration(): number {
  const scope = als.getStore();
  if (!scope) throw new Error("No signed-in user for this request.");
  return scope.dbGeneration;
}

export function currentUserDBRevision(): number {
  const scope = als.getStore();
  if (!scope) throw new Error("No signed-in user for this request.");
  return scope.dbRevision;
}

export function currentUserDBExists(): boolean {
  const scope = als.getStore();
  if (!scope) throw new Error("No signed-in user for this request.");
  return scope.dbExists;
}

export function setCurrentAppState(key: string, value: unknown, revision: number, exists: boolean): void {
  const scope = als.getStore();
  if (!scope) throw new Error("App state is only available in a request scope.");
  scope.appStates.set(key, { value, revision, exists, dirty: false });
}

export function currentAppState(key: string) {
  return als.getStore()?.appStates.get(key);
}

export function markCurrentAppStateDirty(key: string, value: unknown): void {
  const scope = als.getStore();
  const state = scope?.appStates.get(key);
  if (!scope || !state) throw new Error(`App state "${key}" was not initialized for this request.`);
  scope.appStates.set(key, { ...state, value, dirty: true });
}

export function dirtyCurrentAppStates() {
  const scope = als.getStore();
  if (!scope) return [];
  return [...scope.appStates.entries()].filter(([, state]) => state.dirty);
}

export function markCurrentAppStateSaved(key: string, expected: { value: unknown; revision: number }): void {
  const scope = als.getStore();
  const state = scope?.appStates.get(key);
  if (!scope || !state) return;
  if (state.revision !== expected.revision) return;
  scope.appStates.set(key, {
    ...state,
    revision: state.revision + 1,
    exists: true,
    dirty: state.value !== expected.value,
  });
}
