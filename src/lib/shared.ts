import fs from "node:fs";
import path from "node:path";
import { DATA_DIR, writeFileAtomic } from "./data-dir";
import { catalogQuestions, COMMUNITY_DOC_ID } from "./community";
import { getDB, mutate, uid } from "./db";
import { currentUserId } from "./scope";
import type { PdfDocument, Question } from "./types";

/**
 * Sample papers the admin publishes for every student. They live in data/shared.json. When a student's
 * account is next used, the papers are copied into their own question bank (see syncShared), so practice,
 * tests, progress and bookmarks all work on them like on any other PDF.
 */
export interface Paper {
  id: string;
  title: string;
  ownerId: string;
  docId: string;
  method: PdfDocument["method"];
  publishedAt: string;
  /** Changes every time the paper is published again. */
  version: string;
  questions: Question[];
}

const FILE = path.join(DATA_DIR, "shared.json");
const g = globalThis as unknown as { __shared?: { mtime: number; papers: Paper[] } };

function readAll(): Paper[] {
  let mtime = 0;
  try {
    mtime = fs.statSync(FILE).mtimeMs;
  } catch {
    return [];
  }
  if (g.__shared && g.__shared.mtime === mtime) return g.__shared.papers;
  let papers: Paper[] = [];
  try {
    papers = (JSON.parse(fs.readFileSync(FILE, "utf8")).papers ?? []) as Paper[];
  } catch {
    papers = [];
  }
  g.__shared = { mtime, papers };
  return papers;
}

function writeAll(papers: Paper[]) {
  writeFileAtomic(FILE, JSON.stringify({ papers }));
  g.__shared = undefined;
}

export const listPapers = (): Paper[] => readAll();

export interface PaperInfo {
  id: string;
  title: string;
  docId: string;
  count: number;
  publishedAt: string;
}
export const paperInfo = (p: Paper): PaperInfo => ({ id: p.id, title: p.title, docId: p.docId, count: p.questions.length, publishedAt: p.publishedAt });

/** Publish (or update) one of the signed-in admin's PDFs as a sample paper. */
export function publishDoc(docId: string): { paper: PaperInfo } | { error: string } {
  const db = getDB();
  const doc = db.documents.find((d) => d.id === docId);
  if (!doc || doc.sharedId || doc.community) return { error: "That PDF was not found." };
  const questions = db.questions.filter((q) => q.docId === docId && q.source === "pdf");
  if (!questions.length) return { error: "This PDF has no questions yet. Wait until it finishes reading." };
  const ownerId = currentUserId();
  const title = doc.name.replace(/\.pdf$/i, "").trim() || "Sample paper";
  const papers = readAll().slice();
  const at = new Date().toISOString();
  const i = papers.findIndex((p) => p.ownerId === ownerId && p.docId === docId);
  const paper: Paper = {
    id: i >= 0 ? papers[i].id : uid(),
    title,
    ownerId,
    docId,
    method: doc.method,
    publishedAt: at,
    version: uid(),
    questions: questions.map((q) => ({ ...q, sourceName: title })),
  };
  if (i >= 0) papers[i] = paper;
  else papers.push(paper);
  writeAll(papers);
  return { paper: paperInfo(paper) };
}

export function unpublish(paperId: string): boolean {
  const papers = readAll();
  if (!papers.some((p) => p.id === paperId)) return false;
  writeAll(papers.filter((p) => p.id !== paperId));
  return true;
}

/**
 * Bring the signed-in account up to date with the published papers: add new ones, refresh changed ones,
 * remove ones that were unpublished. Does nothing (and writes nothing) when the account is already current.
 */
export function syncShared(): void {
  const me = currentUserId();
  const papers = readAll().filter((p) => p.ownerId !== me); // the admin already has their own copy
  const sig = papers.map((p) => `${p.id}:${p.version}`).sort().join(",");
  const db = getDB();
  if ((db.sharedSig ?? "") === sig) return;

  mutate((d) => {
    const mine = new Map(d.documents.filter((x) => x.sharedId).map((x) => [x.sharedId!, x]));
    const wanted = new Set(papers.map((p) => p.id));
    const drop = new Set<string>(); // question ids that no longer exist for this account

    // Unpublished papers disappear.
    for (const [sid, doc] of mine) {
      if (wanted.has(sid)) continue;
      for (const q of d.questions) if (q.docId === doc.id) drop.add(q.id);
      d.documents = d.documents.filter((x) => x.id !== doc.id);
      mine.delete(sid);
    }

    const byId = new Map(d.questions.map((q) => [q.id, q]));
    for (const p of papers) {
      let doc = mine.get(p.id);
      if (doc && doc.sharedVersion === p.version) continue;
      if (!doc) {
        doc = { id: `shared-${p.id}`, name: p.title, pages: 0, questionCount: 0, method: p.method, uploadedAt: p.publishedAt, sharedId: p.id };
        d.documents.push(doc);
      }
      const keep = new Set(p.questions.map((q) => q.id));
      for (const q of d.questions) if (q.docId === doc.id && !keep.has(q.id)) drop.add(q.id);
      for (const q of p.questions) {
        const existing = byId.get(q.id);
        if (existing) {
          existing.docId = doc.id;
          existing.hash = q.hash;
        } else {
          const copy = { ...q, docId: doc.id, sourceName: p.title };
          d.questions.push(copy);
          byId.set(q.id, copy);
        }
        drop.delete(q.id);
      }
      doc.name = p.title;
      doc.sharedVersion = p.version;
      doc.questionCount = p.questions.length;
    }

    // Removing a paper leaves its catalog questions and student progress available.
    if (drop.size) {
      for (const q of catalogQuestions()) {
        if (!drop.delete(q.id)) continue;
        const existing = byId.get(q.id);
        if (existing) Object.assign(existing, q, { docId: COMMUNITY_DOC_ID });
      }
    }
    if (drop.size) {
      d.questions = d.questions.filter((q) => !drop.has(q.id));
      d.attempts = d.attempts.filter((a) => !drop.has(a.questionId));
      d.bookmarks = d.bookmarks.filter((b) => !drop.has(b));
      for (const k of drop) delete d.notes[k];
      for (const s of d.sessions) s.questionIds = s.questionIds.filter((q) => !drop.has(q));
      d.sessions = d.sessions.filter((s) => s.questionIds.length > 0);
    }
    delete d.communitySig;
    d.sharedSig = sig;
  });
}
