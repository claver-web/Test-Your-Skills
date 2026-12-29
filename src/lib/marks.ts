import type { Session } from "./types";

/** Marks for the question at position `i`: its section's in a mock test, otherwise the session's. */
export function marksAt(s: Session, i: number): { marks: number; negative: number; section: number } {
  let end = 0;
  for (const [n, x] of (s.sections ?? []).entries()) {
    end += x.count;
    if (i < end) return { marks: x.marks, negative: x.negative, section: n };
  }
  return { marks: s.marks ?? 1, negative: s.negativeMarking, section: -1 };
}
export const round2 = (n: number) => Math.round(n * 100) / 100;
export const totalMarks = (s: Session) => Math.round(s.questionIds.reduce((n, _, i) => n + marksAt(s, i).marks, 0));
