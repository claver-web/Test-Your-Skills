/**
 * Question text is plain text with two marks: __words__ are underlined, and a run of underscores standing alone is a blank.
 * The phone app has the same file in mobile/src/lib; keep them the same.
 */
export type Piece = { kind: "text" | "mark" | "blank"; text: string };

const MARK = /(?<![_])__(?=[^\s_])([^\n]*?[^\s_])__(?!_)|_{2,}/g;

export function pieces(text: string): Piece[] {
  const out: Piece[] = [];
  let at = 0;
  for (const m of text.matchAll(MARK)) {
    if (m.index > at) out.push({ kind: "text", text: text.slice(at, m.index) });
    out.push(m[1] ? { kind: "mark", text: m[1] } : { kind: "blank", text: "________" });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ kind: "text", text: text.slice(at) });
  return out;
}

const ASKS_BLANK = /fill (in|up) the blank|fill in the gap/i;
/** True when a question asks for a blank to be filled but shows none, so nobody could answer it. */
export const blankMissing = (text: string): boolean => ASKS_BLANK.test(text) && !/_{2,}|\.{3,}|…|-{2,}|–|—|\(\s*\)|\[\s*\]/.test(text);
