import type { Prisma } from "@prisma/client";
import { requireDatabase } from "./data-dir";
import type { Question } from "./types";

/**
 * The question bank in PostgreSQL (tables Subject, Topic and Mcq). Every account practises from it, and it grows as users
 * add questions. Each server keeps a copy in memory and only fetches what changed, using a counter that every write raises.
 */
export const BANK_DOC_ID = "bank";
export const COMMUNITY_DOC_ID = "community";
export const isCatalogDoc = (docId: string | null) => docId === BANK_DOC_ID || docId === COMMUNITY_DOC_ID;

export const CATALOG_KEY = "mcq-revision";
/** Rows saved by a slow transaction can carry an older time than ones already seen, so look back a little. */
const OVERLAP_MS = 2 * 60_000;
const PAGE = 5000;

const cache = { revision: -1, since: new Date(0), byId: new Map<string, Question>(), list: [] as readonly Question[] };
let loading: Promise<void> | null = null;

const include = { subject: { select: { name: true } }, topic: { select: { name: true } } } satisfies Prisma.McqInclude;
type Row = Prisma.McqGetPayload<{ include: typeof include }>;

/** The whole bank, read in four parts at once. The parts meet end to end, so every id falls in exactly one. */
async function everything(): Promise<Row[]> {
  const { mcq, subject, topic } = requireDatabase();
  const names = async () => {
    const [s, t] = await Promise.all([subject.findMany(), topic.findMany({ select: { id: true, name: true } })]);
    return { subjects: new Map(s.map((x) => [x.id, { name: x.name }])), topics: new Map(t.map((x) => [x.id, { name: x.name }])) };
  };
  const cuts = ["4", "8", "c"];
  const parts = [...cuts, undefined].map((lt, i) => mcq.findMany({ where: { hidden: false, id: { ...(i ? { gte: cuts[i - 1] } : {}), ...(lt ? { lt } : {}) } } }));
  const [first, ...rows] = await Promise.all([names(), ...parts]);
  const all = rows.flat();
  // A subject or topic added while we were reading is looked up again.
  const { subjects, topics } = all.every((r) => first.subjects.has(r.subjectId) && first.topics.has(r.topicId)) ? first : await names();
  return all.map((r) => ({ ...r, subject: subjects.get(r.subjectId)!, topic: topics.get(r.topicId)! }));
}

// Frozen because every request shares these objects.
const toQuestion = (r: Row): Question =>
  Object.freeze({
    id: r.id,
    hash: r.hash,
    text: r.text,
    options: r.options,
    answerIndex: r.answerIndex,
    explanation: r.explanation,
    subject: r.subject.name,
    topic: r.topic.name,
    difficulty: r.difficulty as Question["difficulty"],
    exam: r.exam,
    year: r.year,
    source: r.source as Question["source"],
    docId: r.ownerName ? COMMUNITY_DOC_ID : BANK_DOC_ID,
    sourceName: r.sourceName,
    sourceUrl: r.sourceUrl,
    answerFromSource: r.answerFromSource,
    ...(r.ownerName ? { community: { ownerId: r.ownerId ?? "", ownerName: r.ownerName, access: "free" as const } } : {}),
    createdAt: r.createdAt.toISOString(),
  });

async function refresh(revision: number): Promise<void> {
  const { mcq } = requireDatabase();
  if (cache.revision < 0) {
    for (const r of await everything()) {
      cache.byId.set(r.id, toQuestion(r));
      if (r.updatedAt > cache.since) cache.since = r.updatedAt;
    }
    // The same order on every server.
    cache.list = [...cache.byId.values()].sort((a, b) => (a.id < b.id ? -1 : 1));
    cache.revision = revision;
    return;
  }
  const from = new Date(cache.since.getTime() - OVERLAP_MS);
  let newest = cache.since;
  for (let after: string | undefined; ; ) {
    const rows = await mcq.findMany({ where: { updatedAt: { gte: from } }, include, orderBy: { id: "asc" }, take: PAGE, ...(after ? { cursor: { id: after }, skip: 1 } : {}) });
    for (const r of rows) {
      if (r.hidden) cache.byId.delete(r.id);
      else cache.byId.set(r.id, toQuestion(r));
      if (r.updatedAt > newest) newest = r.updatedAt;
    }
    if (rows.length < PAGE) break;
    after = rows[rows.length - 1].id;
  }
  cache.list = [...cache.byId.values()];
  cache.since = newest;
  cache.revision = revision;
}

/** Make sure this server's copy is at least as new as `revision`. */
export async function loadCatalog(revision: number): Promise<void> {
  while (cache.revision < revision) {
    loading ??= refresh(revision).finally(() => {
      loading = null;
    });
    await loading;
  }
}

/** True when this server already holds the bank as it was at `revision`. */
export const catalogReady = (revision: number): boolean => cache.revision >= revision;

/** Just these bank questions, straight from the database, and how many other visible ones there are. */
export async function catalogSample(ids: string[], own: Question[], everySource: boolean): Promise<{ found: Question[]; rest: number }> {
  const { mcq } = requireDatabase();
  const notOwn = { hash: { notIn: own.map((q) => q.hash) } };
  const [rows, rest] = await Promise.all([
    ids.length ? mcq.findMany({ where: { id: { in: ids }, hidden: false }, include }) : [],
    mcq.count({
      where: {
        hidden: false,
        id: { notIn: [...ids, ...own.map((q) => q.id)] },
        ...notOwn,
        // The same rule as visibleQuestions() in db.ts.
        ...(everySource ? {} : { OR: [{ source: "pdf" }, { ownerName: { gt: "" } }] }),
      },
    }),
  ]);
  return { found: rows.map(toQuestion), rest };
}

export const catalogQuestions = (): readonly Question[] => cache.list;

/** An account's own questions together with the bank, without repeating ones it already has. */
export function withCatalog(stored: Question[], bank: readonly Question[] = cache.list): Question[] {
  const own = withoutCatalog(stored);
  const ids = new Set(own.map((q) => q.id));
  const hashes = new Set(own.map((q) => q.hash));
  return [...own, ...bank.filter((q) => !ids.has(q.id) && !hashes.has(q.hash))];
}
export const withoutCatalog = (all: Question[]): Question[] => all.filter((q) => !isCatalogDoc(q.docId));

export interface CatalogChanges {
  add: Question[];
  hide: { ids: string[]; anyOwner: boolean }[];
}

/** Write to the bank inside the caller's transaction. Questions already in it are skipped. Returns how many were new. */
export async function saveCatalog(tx: Prisma.TransactionClient, { add, hide }: CatalogChanges, userId: string): Promise<number> {
  let changed = 0;
  for (const h of hide) changed += (await tx.mcq.updateMany({ where: { id: { in: h.ids }, hidden: false, ...(h.anyOwner ? {} : { ownerId: userId }) }, data: { hidden: true } })).count;

  let added = 0;
  if (add.length) {
    const names = [...new Set(add.map((q) => q.subject))];
    await tx.subject.createMany({ data: names.map((name) => ({ name })), skipDuplicates: true });
    const subjects = new Map((await tx.subject.findMany({ where: { name: { in: names } } })).map((s) => [s.name, s.id]));
    const topicKey = (subjectId: number, name: string) => `${subjectId}|${name}`;
    const wanted = new Map(add.map((q) => [topicKey(subjects.get(q.subject)!, q.topic), { subjectId: subjects.get(q.subject)!, name: q.topic }]));
    await tx.topic.createMany({ data: [...wanted.values()], skipDuplicates: true });
    const topics = new Map((await tx.topic.findMany({ where: { subjectId: { in: [...subjects.values()] } } })).map((t) => [topicKey(t.subjectId, t.name), t.id]));

    // Someone who deleted a question and adds it again gets it back.
    changed += (await tx.mcq.updateMany({ where: { hash: { in: add.map((q) => q.hash) }, hidden: true, ownerId: userId }, data: { hidden: false } })).count;
    added = (
      await tx.mcq.createMany({
        skipDuplicates: true,
        data: add.map((q) => ({
          id: q.id,
          hash: q.hash,
          text: q.text,
          options: q.options,
          answerIndex: q.answerIndex,
          explanation: q.explanation,
          subjectId: subjects.get(q.subject)!,
          topicId: topics.get(topicKey(subjects.get(q.subject)!, q.topic))!,
          difficulty: q.difficulty,
          exam: q.exam,
          year: q.year,
          source: q.source,
          sourceName: q.sourceName,
          sourceUrl: q.sourceUrl,
          answerFromSource: q.answerFromSource,
          ownerId: q.community?.ownerId ?? null,
          ownerName: q.community?.ownerName ?? null,
        })),
      })
    ).count;
  }
  if (changed + added > 0) await tx.appState.upsert({ where: { key: CATALOG_KEY }, create: { key: CATALOG_KEY, value: {}, revision: 1 }, update: { revision: { increment: 1 } } });
  return added;
}
