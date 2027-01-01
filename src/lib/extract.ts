import { getDocumentProxy, getResolvedPDFJS } from "unpdf";
import { get, head } from "@vercel/blob";
import { friendlyError, hasApiKey } from "./ai";
import { generateStructured } from "./llm";
import { heuristicExtract } from "./heuristic";
import { ExtractionSchema, type ExtractedQuestion } from "./extract-types";
import { EXAMS, SUBJECTS } from "./taxonomy";
import type { Question } from "./types";
import { blankMissing } from "./rich-text";

export interface Hints {
  exam?: string;
  subject?: string;
  year?: number;
}

export type Progress =
  | { type: "start"; pages: number; chunks: number; method: "text" | "vision" | "heuristic" }
  | { type: "chunk"; done: number; total: number; found: number }
  | { type: "warn"; message: string };

export interface ExtractResult {
  questions: Omit<Question, "id" | "hash" | "createdAt">[];
  pages: number;
  method: "text" | "vision" | "heuristic";
  warnings: string[];
}

/** Signs that the AI was not sure of an answer it worked out. Such a question could mark a right answer wrong. */
const UNSURE = /\bwait\b[,:. ]|\blet'?s (re-?)?(check|verify|evaluate|calculate|read)|re-?(evaluat|calculat|verify)|poorly transcribed|none of the (given )?options/i;

const SYSTEM = `You are a senior question-bank editor for Indian government competitive exams (UPSC, SSC, RRB/Railway, IBPS/SBI Banking, State PSC, Defence).
Your job: extract every multiple-choice question from the supplied study material and classify it precisely.

Rules:
- Copy each question and its options faithfully. Only repair obvious PDF/OCR damage (broken words, stray hyphens, odd spacing). Keep the original language (English or Hindi).
- Underlined, bold or italic words matter when a question refers to them ("the underlined word", "the word in bold", "Select the synonym of the given word" above a full sentence). Put two underscores on each side of exactly those words: "He started with the __bear__ minimum." If the formatting was lost, work out from the options and answer which words were meant; if you cannot tell, skip the question.
- Show every blank in a fill-in-the-blank question as six underscores: "She ______ to school." If the blank was lost, put it back where the answer fits; if you cannot tell where, skip the question.
- Remove option labels such as "A.", "(b)", "3)" from the option strings. Keep options in their original order.
- Keep statement-based, assertion-reason, "which of the above is correct" and matching-type questions COMPLETE: include the numbered statements/lists inside the question text, using line breaks.
- Skip anything that is not a multiple-choice question, any question that depends on a figure or image you cannot see, and any question that is cut off or incomplete at the edge of the text.
- answer_index is 0-based. If the document gives the answer (inline, or in an answer-key section), use it and set answer_source to "document". Otherwise solve the question carefully yourself and set answer_source to "solved". If you cannot determine a reliable answer, skip the question.
- For a question you solve: work out the result first, then set answer_index to the option that equals it, and check that the explanation ends in that same option. If no option equals your result, skip the question. Never write doubts, second thoughts or remarks about the source in an explanation.
- Keep root signs (√2), powers (x², x⁴), fractions (3 7/11) and ₹ exactly. They are often lost in PDF text ("20 2" for 20√2, "x3" for x³), so put them back when the working shows what they were.
- explanation: reuse the document's explanation if present, otherwise write a clear 1-3 sentence explanation of why the answer is right (and, where useful, why a tempting option is wrong).
- subject must be one of the allowed values. topic is a specific syllabus topic in 1-4 words, Title Case, used consistently (e.g. "Fundamental Rights", "Percentage", "Mughal Empire", "Synonyms").
- difficulty: "basic" = direct recall, "intermediate" = needs understanding or a short calculation, "advanced" = multi-statement, multi-step or tricky.
- exam and year: if the question or a nearby heading says where it appeared (e.g. "SSC CGL 2019 Tier-1", "UPSC Prelims 2021", "RRB NTPC 2016"), set exam to one of UPSC, SSC, Railway, Banking, State PSC, Defence, Other, set year to the 4-digit year, and put the full label in source_label. Use empty string / 0 when not stated; do not guess.
- Never invent questions. If the text contains no MCQs, return an empty list.`;

function chunkPages(pages: string[], maxChars = 12000, offset = 0): { text: string; from: number; to: number }[] {
  const chunks: { text: string; from: number; to: number }[] = [];
  let buf = "";
  let from = offset + 1;
  pages.forEach((p, i) => {
    const t = p.trim();
    if (buf && buf.length + t.length > maxChars) {
      chunks.push({ text: buf, from, to: i + offset });
      buf = "";
      from = i + 1 + offset;
    }
    buf += (buf ? "\n\n" : "") + `[Page ${i + 1}]\n` + t;
  });
  if (buf.trim()) chunks.push({ text: buf, from, to: pages.length + offset });
  return chunks;
}

/** Page text with the labels that carry no question content removed (Q numbers, A) B) C) D), stats, dates). */
function usableText(t: string): string {
  return t
    .replace(/\bQ\.?\s*\d+\.?/gi, " ")
    .replace(/\b[A-Da-d]\)/g, " ")
    .replace(/\d+(\.\d+)?\s*%/g, " ")
    .replace(/\b(attempted|right|wrong|correct|incorrect)\b/gi, " ")
    .replace(/\{[^}]*\}/g, " ")
    .replace(/[\d\s\-–>:/.,]+/g, (m) => (m.trim().length > 0 ? " " : m))
    .trim();
}

function findAnswerKey(pages: string[], minFrac = 0.3): string {
  const full = pages.join("\n");
  const m = [...full.matchAll(/answer\s*key|answers?\s*[:\-]?\s*\n\s*1\s*[-–.:)]/gi)].pop();
  if (!m || m.index === undefined || m.index < full.length * minFrac) return "";
  return full.slice(m.index, m.index + 8000);
}

function hintText(h: Hints): string {
  const parts = [h.exam && `exam = ${h.exam}`, h.subject && `subject = ${h.subject}`, h.year && `year = ${h.year}`].filter(Boolean);
  return parts.length
    ? `\nThe uploader says this material is: ${parts.join(", ")}. Use these as defaults when the text itself does not say otherwise.`
    : "";
}

async function pool<T, R>(items: T[], size: number, fn: (x: T, i: number) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i], i);
      }
    }),
  );
  return out;
}

/** The PDF handed to the AI so it can read pages as images: a Gemini file, or the file itself as base64. */
export interface PdfSource {
  uri?: string;
  b64?: string;
}

/** Returns null when the output was too long for one call (caller splits and retries). */
async function callExtract(prompt: string, warnings: string[], pdf?: PdfSource): Promise<ExtractedQuestion[] | null> {
  const res = await generateStructured({ system: SYSTEM, prompt, schema: ExtractionSchema, pdfBase64: pdf?.b64, pdfUri: pdf?.uri, maxTokens: 16000 });
  if (res.status === "refused") {
    warnings.push("The AI declined to process one section of the document.");
    return [];
  }
  if (res.status === "truncated") return null;
  if (res.status === "invalid") {
    warnings.push("The AI returned an unreadable answer for one section; some questions may be missing.");
    return [];
  }
  return res.data?.questions ?? [];
}

async function extractTextChunk(text: string, hints: Hints, key: string, warnings: string[], depth = 0): Promise<ExtractedQuestion[]> {
  const prompt =
    `Extract all multiple-choice questions from the study material below.${hintText(hints)}\n\n` +
    `<material>\n${text}\n</material>` +
    (key ? `\n\n<answer_key_section note="May contain answers for questions in the material above. Match by question number.">\n${key}\n</answer_key_section>` : "");
  const out = await callExtract(prompt, warnings);
  if (out) return out;
  // Output was too long for one call: split the chunk and retry.
  if (depth < 2 && text.length > 2000) {
    const mid = text.lastIndexOf("\n", Math.floor(text.length / 2));
    const a = await extractTextChunk(text.slice(0, mid), hints, key, warnings, depth + 1);
    const b = await extractTextChunk(text.slice(mid), hints, key, warnings, depth + 1);
    return [...a, ...b];
  }
  warnings.push("One section was too dense to extract completely.");
  return [];
}

export type PdfDoc = Awaited<ReturnType<typeof getDocumentProxy>>;

export async function openPdf(buf: Buffer): Promise<PdfDoc> {
  // Copy small files; for huge ones reuse the memory instead of doubling it.
  const view = buf.length < 64 * 1024 * 1024 ? new Uint8Array(buf) : new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
  return getDocumentProxy(view);
}

/** Open a private Blob-backed PDF using byte ranges so large source files are never buffered by a function. */
export async function openPrivatePdf(pathname: string, displayName: string): Promise<{ pdf: PdfDoc; size: number }> {
  const metadata = await head(pathname);
  if (!metadata || !Number.isSafeInteger(metadata.size) || metadata.size <= 0 || metadata.size > 1024 * 1024 * 1024) {
    throw new Error("The private PDF is missing, empty, or larger than 1 GB.");
  }
  const size = metadata.size;
  const pdfjs = await getResolvedPDFJS();
  const transport = new pdfjs.PDFDataRangeTransport(size, null, false, displayName);
  transport.requestDataRange = (begin, end) => {
    void (async () => {
      const result = await get(pathname, {
        access: "private",
        useCache: false,
        headers: { Range: `bytes=${begin}-${Math.min(end, size) - 1}` },
      });
      if (!result || result.statusCode !== 200 || !result.stream) throw new Error("PDF range was not available.");
      const contentRange = result.headers.get("content-range");
      const match = contentRange && /^bytes (\d+)-(\d+)\/(\d+)$/.exec(contentRange);
      if (!match || Number(match[1]) !== begin || Number(match[3]) !== size) {
        await result.stream.cancel();
        throw new Error("Private Blob storage did not provide a bounded PDF range response.");
      }
      const expected = Number(match[2]) - begin + 1;
      if (expected <= 0 || expected > 1024 * 1024) {
        await result.stream.cancel();
        throw new Error("PDF range request exceeded the allowed chunk size.");
      }
      const bytes = new Uint8Array(expected);
      const reader = result.stream.getReader();
      let offset = 0;
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          if (offset + value.byteLength > expected) throw new Error("PDF range response was larger than requested.");
          bytes.set(value, offset);
          offset += value.byteLength;
        }
      } finally {
        reader.releaseLock();
      }
      if (offset !== expected) throw new Error("PDF range response was incomplete.");
      transport.onDataRange(begin, bytes);
    })().catch(() => transport.abort());
  };
  const pdf = await getDocumentProxy(undefined, {
    range: transport,
    rangeChunkSize: 64 * 1024,
    disableAutoFetch: true,
    disableStream: true,
  });
  return { pdf, size };
}

/** Text of pages from..to (1-based, inclusive), one string per page. Only these pages are read. */
export async function pageTexts(pdf: PdfDoc, from: number, to: number): Promise<string[]> {
  const out: string[] = [];
  for (let n = from; n <= to; n++) {
    const page = await pdf.getPage(n);
    const tc = await page.getTextContent();
    out.push(tc.items.map((it) => ("str" in it ? it.str + (it.hasEOL ? "\n" : "") : "")).join(""));
    page.cleanup();
  }
  return out;
}

/** Answer key found in the last pages of a document (used by every slice of a big PDF). */
export const tailAnswerKey = (pages: string[]) => findAnswerKey(pages, 0);

export interface SliceResult {
  raw: ExtractedQuestion[];
  method: "text" | "vision" | "heuristic";
  warnings: string[];
}

/** Extract the questions from one slice of a PDF. `pages[0]` is page number `firstPage`. */
export async function extractSlice(a: { pages: string[]; firstPage: number; hints: Hints; useAi: boolean; key: string; visionSource?: () => Promise<PdfSource | null> }): Promise<SliceResult> {
  const { pages, firstPage, hints, key } = a;
  const lastPage = firstPage + pages.length - 1;
  const warnings: string[] = [];
  const chars = pages.reduce((n, p) => n + usableText(p).length, 0);
  const scanned = chars < pages.length * 80;

  if (!a.useAi || !hasApiKey()) {
    if (scanned) {
      warnings.push(hasApiKey() ? "Some pages look scanned (no selectable text). Reading scans needs AI, so they were skipped. Upgrade to Pro on the Pricing page, or wait for your free AI uses to reset next month." : "Some pages look scanned (no selectable text). Add GEMINI_API_KEY (or ANTHROPIC_API_KEY) so the AI can read them.");
      return { raw: [], method: "heuristic", warnings };
    }
    warnings.push(hasApiKey() ? "You have no free AI uses left this month, so the basic pattern parser was used and topics are not auto-classified. Upgrade to Pro on the Pricing page for full AI extraction." : "No API key configured: used the basic pattern parser. Subjects/topics are not auto-classified. Add GEMINI_API_KEY (or ANTHROPIC_API_KEY) for full AI extraction.");
    return { raw: heuristicExtract(pages), method: "heuristic", warnings };
  }

  if (!scanned) {
    const chunks = chunkPages(pages, 12000, firstPage - 1);
    const results = await pool(chunks, 3, async (c) => {
      try {
        return await extractTextChunk(c.text, hints, key, warnings);
      } catch (e) {
        if (e instanceof Error && /API key|rejected/i.test(e.message)) throw e;
        warnings.push(`Pages ${c.from}-${c.to} failed: ${friendlyError(e)}`);
        return [] as ExtractedQuestion[];
      }
    });
    return { raw: results.flat(), method: "text", warnings };
  }

  const source = a.visionSource ? await a.visionSource() : null;
  if (!source) {
    warnings.push(`Pages ${firstPage}-${lastPage} hold their questions as pictures, and the PDF is too large to attach for visual reading. Split scanned PDFs into files under 30 MB.`);
    return { raw: [], method: "vision", warnings };
  }
  // The text layer still carries the question numbers (Q215.) even when the questions themselves are pictures.
  // That gives a checklist: how many questions each range should return. Short ranges are split and read again.
  const labelled = pages.map((t) => [...t.matchAll(/\bQ\.?\s*(\d+)\./g)].map((m) => Number(m[1])));
  const expectedIn = (from: number, to: number) => labelled.slice(from - firstPage, to - firstPage + 1).flat();

  async function readRange(from: number, to: number): Promise<ExtractedQuestion[]> {
    const nums = expectedIn(from, to);
    const checklist = nums.length
      ? ` These pages hold ${nums.length} numbered questions (Q${Math.min(...nums)} to Q${Math.max(...nums)}). Return every one of them. Do not skip a question because its answer is not printed: solve it yourself.`
      : "";
    const prompt = `The questions in this PDF are printed as images or scans. Look at the page images and read ONLY pages ${from} to ${to} (1-indexed). Extract all multiple-choice questions on those pages, with their full text and options. Ignore statistics such as "Attempted", "Right", "Wrong" percentages and dates. If an answer key exists on a later page, use it.${checklist}${hintText(hints)}`;
    let got: ExtractedQuestion[] = [];
    try {
      got = (await callExtract(prompt, warnings, source!)) ?? [];
    } catch (e) {
      if (e instanceof Error && /API key|rejected/i.test(e.message)) throw e;
      warnings.push(`Pages ${from}-${to} failed: ${friendlyError(e)}`);
    }
    if (nums.length && got.length < nums.length * 0.85 && to > from) {
      const half = Math.floor((from + to) / 2);
      const split = [...(await readRange(from, half)), ...(await readRange(half + 1, to))];
      if (split.length > got.length) got = split;
    }
    return got;
  }

  const step = 4;
  const ranges: [number, number][] = [];
  for (let p = firstPage; p <= lastPage; p += step) ranges.push([p, Math.min(lastPage, p + step - 1)]);
  const results = await pool(ranges, 3, ([from, to]) => readRange(from, to));
  const expected = labelled.flat().length;
  const got = results.flat().length;
  if (expected && got < expected * 0.85) warnings.push(`Pages ${firstPage}-${lastPage}: read ${got} of about ${expected} questions. Some may be missing.`);
  return { raw: results.flat(), method: "vision", warnings };
}

const currentYear = new Date().getFullYear();

function matchExam(s: string | null | undefined): string | null {
  if (!s) return null;
  const t = s.trim().toLowerCase();
  if (!t) return null;
  const hit = EXAMS.find((e) => e.toLowerCase() === t);
  if (hit) return hit;
  if (/upsc|ias|civil services|csat|nda|cds/.test(t)) return /nda|cds/.test(t) ? "Defence" : "UPSC";
  if (/ssc|cgl|chsl|mts|cpo/.test(t)) return "SSC";
  if (/rrb|railway|ntpc|group ?d|alp/.test(t)) return "Railway";
  if (/ibps|sbi|bank|rbi|po|clerk/.test(t)) return "Banking";
  if (/psc|bpsc|uppsc|mpsc|rpsc/.test(t)) return "State PSC";
  if (/defen[cs]e|army|navy|air ?force|agniveer/.test(t)) return "Defence";
  return "Other";
}

const titleCase = (s: string) =>
  s
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\b([a-z])([a-z']*)/gi, (_, a: string, b: string) => (b.length <= 2 && /^(of|in|on|to|and|or|the|a)$/i.test(a + b) ? a + b : a.toUpperCase() + b.toLowerCase()))
    .replace(/^./, (c) => c.toUpperCase());

export function normalizeExtracted(
  raw: ExtractedQuestion[],
  hints: Hints,
  meta: { source: "pdf" | "ai" | "web"; docId: string | null; sourceName: string; sourceUrl: string | null },
  perItemUrl?: (i: number) => string | null,
): Omit<Question, "id" | "hash" | "createdAt">[] {
  const out: Omit<Question, "id" | "hash" | "createdAt">[] = [];
  raw.forEach((r, i) => {
    const options = r.options.map((o) => o.trim()).filter(Boolean);
    const text = r.question.trim();
    if (!text || options.length < 2 || options.length > 6) return;
    if (blankMissing(text)) return;
    if (r.answer_source !== "document" && UNSURE.test(r.explanation)) return;
    if (!Number.isInteger(r.answer_index) || r.answer_index < 0 || r.answer_index >= options.length) return;
    const subject = (SUBJECTS as readonly string[]).includes(r.subject) ? r.subject : hints.subject && (SUBJECTS as readonly string[]).includes(hints.subject) ? hints.subject : "Other";
    const year = r.year >= 1980 && r.year <= currentYear + 1 ? r.year : hints.year && hints.year >= 1980 ? hints.year : null;
    out.push({
      text,
      options,
      answerIndex: r.answer_index,
      explanation: r.explanation.trim(),
      subject,
      topic: titleCase(r.topic) || "General",
      difficulty: r.difficulty || "intermediate",
      exam: matchExam(r.exam) ?? matchExam(hints.exam) ?? null,
      year,
      source: meta.source,
      docId: meta.docId,
      sourceName: r.source_label?.trim() || meta.sourceName,
      sourceUrl: perItemUrl ? perItemUrl(i) : meta.sourceUrl,
      answerFromSource: r.answer_source === "document",
    });
  });
  return out;
}

/** Free a PDF's memory once its pages have been read. */
export async function closePdf(pdf: PdfDoc): Promise<void> {
  await (pdf as unknown as { destroy?: () => Promise<void> }).destroy?.();
}
