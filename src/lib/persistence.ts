import type { Prisma } from "@prisma/client";
import { after } from "next/server";
import { CATALOG_KEY, catalogReady, catalogSample, loadCatalog, saveCatalog, withoutCatalog } from "./catalog";
import { requireDatabase } from "./data-dir";
import type { DB, Question } from "./types";
import {
  currentAppState,
  markCurrentAppStateDirty,
  currentUserDB,
  currentUserDBExists,
  currentUserDBGeneration,
  currentUserDBIsDirty,
  currentUserDBRevision,
  currentUserId,
  dirtyCurrentAppStates,
  markCurrentAppStateSaved,
  markCurrentUserDBSaved,
  pendingCatalog,
  setCurrentAppState,
  setUnloadedQuestions,
  takePendingCatalog,
} from "./scope";

const STATE_KEYS = ["shared"] as const;

const stateConflict = () => new Error("Data changed during this request. Reload the page and retry.");
const isUniqueConstraint = (error: unknown) =>
  typeof error === "object" && error !== null && "code" in error && error.code === "P2002";

/** What is stored for one account, with the state everyone shares. */
export const readState = (userId: string) => {
  const prisma = requireDatabase();
  return Promise.all([prisma.userQuizState.findUnique({ where: { userId } }), prisma.appState.findMany({ where: { key: { in: [...STATE_KEYS, CATALOG_KEY] } } })]);
};
export type SavedState = Awaited<ReturnType<typeof readState>>;

/** Past this many questions, looking them up one by one is no quicker than loading the bank. */
const QUICK_LIMIT = 4000;

/** Which bank questions the home page and the progress figures need: the ones answered, and those in recent sessions. */
function neededIds(db: Partial<DB>, own: Set<string>): string[] {
  const recent = [...(db.sessions ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8);
  const ids = new Set([...(db.attempts ?? []).map((a) => a.questionId), ...recent.flatMap((s) => s.questionIds)]);
  return [...ids].filter((id) => !own.has(id));
}

/**
 * Get a signed-in user's data ready. `quick` is for pages that only show figures: a server that has just started then
 * answers without reading the whole question bank first, and reads it straight afterwards for the next page.
 */
export async function initializePersistence(userId: string, { quick = false, state }: { quick?: boolean; state?: SavedState } = {}): Promise<void> {
  const [userState, globalStates] = state ?? (await readState(userId));
  const bankRevision = globalStates.find((s) => s.key === CATALOG_KEY)?.revision ?? 0;
  const { hydrateUserDB } = await import("./db");
  const saved = userState?.data as DB | undefined;
  let bank: Question[] | undefined;
  if (quick && !catalogReady(bankRevision)) {
    const own = withoutCatalog(saved?.questions ?? []);
    const ids = neededIds(saved ?? {}, new Set(own.map((q) => q.id)));
    if (ids.length + own.length <= QUICK_LIMIT) {
      const { found, rest } = await catalogSample(ids, own, !!saved?.settings?.agentQuestions);
      bank = found;
      setUnloadedQuestions(rest);
      after(() => loadCatalog(bankRevision).catch(() => {}));
    }
  }
  if (!bank) await loadCatalog(bankRevision);
  hydrateUserDB(userId, saved, userState?.revision ?? 0, !!userState, bank);
  const byKey = new Map(globalStates.map((state) => [state.key, state]));
  for (const key of STATE_KEYS) {
    const state = byKey.get(key);
    setCurrentAppState(key, state?.value, state?.revision ?? 0, !!state);
  }
}

export function getAppState<T>(key: string, fallback: T): T {
  const state = currentAppState(key);
  if (!state) throw new Error(`App state "${key}" was not initialized for this request.`);
  return (state.value as T | undefined) ?? fallback;
}

export function setAppState<T>(key: string, value: T): void {
  markCurrentAppStateDirty(key, value);
}

export async function flushPersistence(userId: string): Promise<void> {
  const prisma = requireDatabase();
  if (currentUserId() !== userId) throw new Error("Cannot persist data outside its signed-in request.");
  for (let attempt = 0; attempt < 4; attempt++) {
    const db = currentUserDB();
    const persistUserDB = !!db && currentUserDBIsDirty();
    const dbGeneration = currentUserDBGeneration();
    const appStates = dirtyCurrentAppStates();
    const catalog = takePendingCatalog();
    const persistCatalog = catalog.add.length + catalog.hide.length > 0;
    if (!persistUserDB && !persistCatalog && appStates.length === 0) return;

    await prisma.$transaction(async (tx) => {
      if (persistUserDB && db) {
        const data = JSON.parse(JSON.stringify({ ...db, questions: withoutCatalog(db.questions) })) as Prisma.InputJsonValue;
        if (currentUserDBExists()) {
          const result = await tx.userQuizState.updateMany({
            where: { userId, revision: currentUserDBRevision() },
            data: { data, revision: { increment: 1 } },
          });
          if (result.count !== 1) throw stateConflict();
        } else {
          try {
            await tx.userQuizState.create({ data: { userId, data, revision: 1 } });
          } catch (error) {
            if (isUniqueConstraint(error)) throw stateConflict();
            throw error;
          }
        }
      }

      for (const [key, state] of appStates) {
        const value = JSON.parse(JSON.stringify(state.value)) as Prisma.InputJsonValue;
        if (state.exists) {
          const result = await tx.appState.updateMany({
            where: { key, revision: state.revision },
            data: { value, revision: { increment: 1 } },
          });
          if (result.count !== 1) throw stateConflict();
        } else {
          try {
            await tx.appState.create({ data: { key, value, revision: 1 } });
          } catch (error) {
            if (isUniqueConstraint(error)) throw stateConflict();
            throw error;
          }
        }
      }
      if (persistCatalog) await saveCatalog(tx, catalog, userId);
    }, { timeout: 30_000 });

    if (persistUserDB) markCurrentUserDBSaved(dbGeneration);
    for (const [key, state] of appStates) markCurrentAppStateSaved(key, state);
  }
  if (currentUserDBIsDirty() || dirtyCurrentAppStates().length > 0 || pendingCatalog().add.length + pendingCatalog().hide.length > 0) {
    throw new Error("Data kept changing while this request was being saved. Please retry.");
  }
}
