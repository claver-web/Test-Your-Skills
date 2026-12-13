import type { ExtractedQuestion } from "./extract-types";

/**
 * Regex-based MCQ parser used when no API key is configured (or as a last resort).
 * Handles the common "1. question / (a) (b) (c) (d) / Answer: b" layout and a trailing answer key.
 * It cannot classify well, so subject/topic fall back to the uploader's hints.
 */
export function heuristicExtract(pages: string[]): ExtractedQuestion[] {
  const full = pages.join("\n").replace(/\r/g, "");

  // Optional answer-key section near the end of the document
  const keyMatch = [...full.matchAll(/answer\s*key|answers?\s*[:\-]?\s*\n/gi)].pop();
  let body = full;
  const key = new Map<number, number>();
  if (keyMatch && keyMatch.index !== undefined && keyMatch.index > full.length * 0.4) {
    body = full.slice(0, keyMatch.index);
    const keyText = full.slice(keyMatch.index);
    for (const m of keyText.matchAll(/(\d{1,3})\s*[-–.:)]*\s*\(?([A-Ea-e])\)?(?![a-z])/g)) {
      key.set(Number(m[1]), m[2].toLowerCase().charCodeAt(0) - 97);
    }
  }

  const starts = [...body.matchAll(/(?:^|\n)\s*(?:Q\.?\s*)?(\d{1,3})\s*[.)]\s+(?=\S)/g)];
  const out: ExtractedQuestion[] = [];

  for (let i = 0; i < starts.length; i++) {
    const m = starts[i];
    const num = Number(m[1]);
    const begin = (m.index ?? 0) + m[0].length;
    const end = i + 1 < starts.length ? (starts[i + 1].index ?? body.length) : body.length;
    const block = body.slice(begin, end).trim();

    // find option markers A..D (or a..d) in order
    const markers: { idx: number; len: number; letter: number }[] = [];
    let cursor = 0;
    for (let l = 0; l < 4; l++) {
      const re = new RegExp(`(?:^|\\s)\\(?${String.fromCharCode(97 + l)}\\)?[.)]\\s+|(?:^|\\s)\\(${String.fromCharCode(97 + l)}\\)\\s*`, "i");
      const sub = block.slice(cursor);
      const mm = re.exec(sub);
      if (!mm) break;
      markers.push({ idx: cursor + mm.index, len: mm[0].length, letter: l });
      cursor += mm.index + mm[0].length;
    }
    if (markers.length < 4) continue;

    const qText = block.slice(0, markers[0].idx).replace(/\s+/g, " ").trim();
    if (qText.length < 8) continue;
    const options = markers.map((mk, k) => {
      const to = k + 1 < markers.length ? markers[k + 1].idx : block.length;
      return block.slice(mk.idx + mk.len, to).trim();
    });

    let explanation = "";
    let answerIndex = key.get(num) ?? -1;
    const last = options[3];
    const tail = /(?:\n|\s)(?:Ans(?:wer)?|Correct(?:\s+answer)?)\s*[:\-]?\s*\(?([A-Da-d])\)?[\s\S]*$/i.exec(last);
    if (tail) {
      options[3] = last.slice(0, tail.index).trim();
      if (answerIndex < 0) answerIndex = tail[1].toLowerCase().charCodeAt(0) - 97;
      const ex = /(?:Explanation|Sol(?:ution)?|Exp)\s*[:\-]\s*([\s\S]+)$/i.exec(tail[0]);
      if (ex) explanation = ex[1].replace(/\s+/g, " ").trim();
    }
    const cleaned = options.map((o) => o.replace(/\s+/g, " ").trim());
    if (answerIndex < 0 || answerIndex > 3 || cleaned.some((o) => !o)) continue;

    out.push({
      question: qText,
      options: cleaned,
      answer_index: answerIndex,
      answer_source: "document",
      explanation,
      subject: "",
      topic: "",
      difficulty: "intermediate",
      exam: "",
      year: 0,
      source_label: "",
    });
  }
  return out;
}
