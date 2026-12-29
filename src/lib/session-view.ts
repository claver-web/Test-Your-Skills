import { getDB } from "./db";
import { canReveal, finishSession, scoreSession, timeUp, toClientQuestion, type ClientQuestion } from "./sessions";
import type { Session } from "./types";

export interface SessionView {
  session: Omit<Session, "questionIds"> & { questionIds: string[] };
  questions: (ClientQuestion & { bookmarked: boolean; note: string })[];
  result: ReturnType<typeof scoreSession> | null;
  serverNow: number;
}

/** Build what the browser may see. Answers are withheld until the rules in canReveal allow them. */
export function loadSessionView(id: string): SessionView | null {
  const db = getDB();
  let session = db.sessions.find((s) => s.id === id);
  if (!session) return null;
  // A mock test left open is marked when its time runs out, as in the exam hall.
  if (session.exam && !session.finishedAt && timeUp(session)) session = finishSession(id) ?? session;
  const byId = new Map(db.questions.map((q) => [q.id, q]));
  const bm = new Set(db.bookmarks);
  const questions = session.questionIds
    .map((qid) => byId.get(qid))
    .filter((q): q is NonNullable<typeof q> => !!q)
    .map((q) => ({ ...toClientQuestion(q, canReveal(session, q.id)), bookmarked: bm.has(q.id), note: db.notes[q.id] ?? "" }));
  return {
    session,
    questions,
    result: session.finishedAt ? scoreSession(session, byId) : null,
    serverNow: Date.now(),
  };
}
