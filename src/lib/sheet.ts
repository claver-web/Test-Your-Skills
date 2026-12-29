import zlib from "node:zlib";
import { DIFFICULTIES, EXAMS, SUBJECTS } from "./taxonomy";
import type { Question } from "./types";

/**
 * Reads MCQs from an Excel (.xlsx) or CSV file. No outside library: an .xlsx file is a zip of XML files,
 * so a small reader is enough. Old .xls files are not supported (save them as .xlsx or .csv).
 */

export const MAX_SHEET_BYTES = 15 * 1024 * 1024;
const MAX_ROWS = 20000;
/** Excel itself stops at 16,384 columns; a question sheet needs a handful. */
const MAX_COLS = 200;

// ───────────────────────────── CSV ─────────────────────────────

export function parseCsv(text: string): string[][] {
  const src = text.replace(/^﻿/, "");
  const firstLine = src.split(/\r?\n/, 1)[0] ?? "";
  const count = (c: string) => firstLine.split(c).length - 1;
  const delim = [",", ";", "\t"].sort((a, b) => count(b) - count(a))[0];
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          cell += '"';
          i++;
        } else quoted = false;
      } else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      row.push(cell);
      cell = "";
      rows.push(row);
      row = [];
      if (rows.length > MAX_ROWS + 1) break;
    } else cell += ch;
  }
  if (cell !== "" || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

// ───────────────────────────── XLSX ─────────────────────────────

const TOO_LARGE = "This Excel file is too large to read.";
function inflate(raw: Buffer, limit: number): Buffer {
  try {
    return zlib.inflateRawSync(raw, { maxOutputLength: limit });
  } catch (e) {
    throw new Error((e as NodeJS.ErrnoException).code === "ERR_BUFFER_TOO_LARGE" ? TOO_LARGE : "This Excel file is damaged.");
  }
}

/** Read the files inside a zip held in memory. Only stored and deflate entries (what Excel writes). */
function unzip(buf: Buffer): Map<string, Buffer> {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error("This is not a valid Excel (.xlsx) file.");
  const total = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const out = new Map<string, Buffer>();
  let budget = 120 * 1024 * 1024; // guard against zip bombs
  for (let n = 0; n < total; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) break;
    const method = buf.readUInt16LE(p + 10);
    const csize = buf.readUInt32LE(p + 20);
    const usize = buf.readUInt32LE(p + 24);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.toString("utf8", p + 46, p + 46 + nameLen);
    p += 46 + nameLen + extraLen + commentLen;
    if (!/^xl\/(workbook\.xml|_rels\/workbook\.xml\.rels|sharedStrings\.xml|worksheets\/[^/]+\.xml)$/.test(name)) continue;
    if (usize > budget) throw new Error(TOO_LARGE);
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const raw = buf.subarray(start, start + csize);
    out.set(name, method === 0 ? Buffer.from(raw) : inflate(raw, budget));
    budget -= out.get(name)!.length; // the real size: the one written in the file can be a lie
    if (budget <= 0) throw new Error(TOO_LARGE);
  }
  return out;
}

const unxml = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");

const textOf = (xml: string) => [...xml.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map((m) => unxml(m[1])).join("");

const colIndex = (ref: string) => {
  let n = 0;
  for (const ch of ref.replace(/[^A-Z]/gi, "").toUpperCase()) n = n * 26 + ch.charCodeAt(0) - 64;
  return n - 1;
};

export function parseXlsx(buf: Buffer): string[][] {
  const files = unzip(buf);
  const shared = files.has("xl/sharedStrings.xml")
    ? [...files.get("xl/sharedStrings.xml")!.toString("utf8").matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g)].map((m) => textOf(m[1]))
    : [];

  // The first sheet in the workbook (not just "sheet1.xml": it can be named anything).
  let sheetPath = "";
  const wb = files.get("xl/workbook.xml")?.toString("utf8") ?? "";
  const rels = files.get("xl/_rels/workbook.xml.rels")?.toString("utf8") ?? "";
  const rid = wb.match(/<sheet\b[^>]*\br:id="([^"]+)"/)?.[1];
  if (rid) {
    for (const m of rels.matchAll(/<Relationship\b[^>]*>/g)) {
      if (m[0].match(/\bId="([^"]*)"/)?.[1] === rid) {
        const target = m[0].match(/\bTarget="([^"]+)"/)?.[1];
        if (target) sheetPath = target.startsWith("/") ? target.slice(1) : "xl/" + target.replace(/^\.\//, "");
      }
    }
  }
  if (!files.has(sheetPath)) sheetPath = [...files.keys()].filter((k) => k.startsWith("xl/worksheets/")).sort()[0] ?? "";
  if (!sheetPath) throw new Error("No sheet found in this Excel file.");

  const xml = files.get(sheetPath)!.toString("utf8");
  const rows: string[][] = [];
  for (const rm of xml.matchAll(/<row\b[^>]*?(?:\/>|>([\s\S]*?)<\/row>)/g)) {
    const row: string[] = [];
    for (const cm of (rm[1] ?? "").matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const attrs = cm[1];
      const ref = attrs.match(/\br="([A-Z]+\d+)"/)?.[1];
      const type = attrs.match(/\bt="(\w+)"/)?.[1];
      const body = cm[2] ?? "";
      const v = body.match(/<v>([\s\S]*?)<\/v>/)?.[1];
      let val = "";
      if (type === "s") val = shared[Number(v)] ?? "";
      else if (type === "inlineStr") val = textOf(body);
      else if (v !== undefined) val = unxml(v);
      const at = ref ? colIndex(ref) : row.length;
      if (at >= MAX_COLS) continue;
      while (row.length < at) row.push("");
      row[at] = val;
    }
    rows.push(row);
    if (rows.length > MAX_ROWS + 1) break;
  }
  return rows;
}

export function readSheet(buf: Buffer, fileName: string): string[][] {
  if (/\.xlsx$/i.test(fileName)) return parseXlsx(buf);
  if (/\.csv$/i.test(fileName) || /\.txt$/i.test(fileName)) return parseCsv(buf.toString("utf8"));
  throw new Error("Please choose an Excel (.xlsx) or CSV file. Older .xls files: save them as .xlsx first.");
}

// ───────────────────────────── Questions ─────────────────────────────

export type SheetQuestion = Omit<Question, "id" | "hash" | "createdAt">;

export interface SheetResult {
  questions: SheetQuestion[];
  /** Rows with no category name (and no default category given). Not saved. */
  noCategory: number;
  /** Rows with a missing question, fewer than 2 options, or an answer that matches no option. Not saved. */
  invalid: number;
  rows: number;
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const collapse = (s: string) => s.replace(/\s+/g, " ").trim();

const HEADERS = {
  category: ["category", "categoryname", "subject", "subjectname"],
  question: ["question", "questions", "questiontext", "ques", "q", "text"],
  answer: ["answer", "ans", "correct", "correctanswer", "correctoption", "rightanswer", "key"],
  explanation: ["explanation", "solution", "explain", "reason"],
  topic: ["topic", "subtopic", "chapter"],
  difficulty: ["difficulty", "level"],
  exam: ["exam"],
  year: ["year"],
};

/**
 * Turn the rows of a sheet into questions. The first row must be a header row with at least: a question column,
 * two or more option columns (Option A, Option B, … or A, B, …) and an answer column. A category name is required:
 * either a Category column, or `defaultCategory`. Rows without one are skipped, never saved under a guess.
 */
export function sheetToQuestions(rows: string[][], defaultCategory: string, existing: string[] = []): SheetResult {
  const headerAt = rows.findIndex((r) => r.some((c) => collapse(c)));
  if (headerAt < 0) throw new Error("The file is empty.");
  const head = rows[headerAt].map(norm);
  const find = (names: string[]) => head.findIndex((h) => names.includes(h));

  const col = Object.fromEntries(Object.entries(HEADERS).map(([k, v]) => [k, find(v)])) as Record<keyof typeof HEADERS, number>;
  const optCols: { at: number; slot: number }[] = [];
  head.forEach((h, at) => {
    const m = h.match(/^(?:option|opt|choice)?([a-f]|[1-6])$/);
    if (!m || at === col.question) return;
    optCols.push({ at, slot: /\d/.test(m[1]) ? Number(m[1]) - 1 : m[1].charCodeAt(0) - 97 });
  });
  optCols.sort((a, b) => a.slot - b.slot);

  if (col.question < 0) throw new Error('No "Question" column found. The first row must name the columns: Category, Question, Option A, Option B, Option C, Option D, Answer.');
  if (optCols.length < 2) throw new Error('No option columns found. Name them "Option A", "Option B", "Option C", "Option D".');
  if (col.answer < 0) throw new Error('No "Answer" column found. It can hold A, B, C or D (or 1 to 4, or the option text).');

  const fallback = collapse(defaultCategory).slice(0, 60);
  if (col.category < 0 && !fallback) {
    throw new Error('No category name. Add a "Category" column to the file, or type a category name before adding it. Nothing was saved.');
  }

  // Spell a category the way the app (or an earlier upload) already does, ignoring capital letters.
  const spelled = new Map<string, string>();
  for (const s of SUBJECTS) spelled.set(s.toLowerCase(), s);
  for (const s of existing) if (!spelled.has(s.toLowerCase())) spelled.set(s.toLowerCase(), s);
  const category = (raw: string) => {
    const c = collapse(raw).slice(0, 60);
    if (!c) return "";
    const k = c.toLowerCase();
    if (!spelled.has(k)) spelled.set(k, c[0].toUpperCase() + c.slice(1));
    return spelled.get(k)!;
  };

  const out: SheetQuestion[] = [];
  let noCategory = 0;
  let invalid = 0;
  let count = 0;
  for (const r of rows.slice(headerAt + 1)) {
    if (!r.some((c) => collapse(c))) continue;
    count++;
    const cell = (i: number) => (i >= 0 ? collapse(r[i] ?? "") : "");
    const cat = category(cell(col.category)) || category(fallback);
    if (!cat) {
      noCategory++;
      continue;
    }
    const text = (r[col.question] ?? "").replace(/\r/g, "").trim();
    const slots = optCols.map((o) => cell(o.at));
    const options = slots.filter(Boolean);
    if (!text || options.length < 2) {
      invalid++;
      continue;
    }

    // The answer: a letter (A–F), a position (1–6), or the text of one option.
    const a = cell(col.answer);
    let idx = -1;
    const letter = a.match(/^(?:option|opt)?\s*\(?([a-f])\)?[.)]?$/i)?.[1];
    const digit = a.match(/^(?:option|opt)?\s*([1-6])$/i)?.[1];
    if (letter) idx = letter.toLowerCase().charCodeAt(0) - 97;
    else if (digit) idx = Number(digit) - 1;
    if (idx >= 0) {
      // Positions count the option columns in order; blank ones are not counted.
      const target = slots[idx];
      idx = target ? options.indexOf(target) : -1;
    } else if (a) {
      const hits = options.map((o, i) => (norm(o) === norm(a) ? i : -1)).filter((i) => i >= 0);
      if (hits.length === 1) idx = hits[0];
    }
    if (idx < 0 || idx >= options.length) {
      invalid++;
      continue;
    }

    const diff = cell(col.difficulty).toLowerCase();
    const examRaw = cell(col.exam).toLowerCase();
    const year = Number(cell(col.year).match(/\d{4}/)?.[0]);
    out.push({
      text,
      options,
      answerIndex: idx,
      explanation: (r[col.explanation] ?? "").trim(),
      subject: cat,
      topic: cell(col.topic).slice(0, 80) || "General",
      difficulty: ((DIFFICULTIES as readonly string[]).includes(diff) ? diff : diff === "easy" ? "basic" : diff === "hard" ? "advanced" : "intermediate") as Question["difficulty"],
      exam: EXAMS.find((e) => e.toLowerCase() === examRaw) ?? null,
      year: year >= 1980 && year <= new Date().getFullYear() + 1 ? year : null,
      source: "pdf",
      docId: null,
      sourceName: "",
      sourceUrl: null,
      answerFromSource: true,
    });
  }
  return { questions: out, noCategory, invalid, rows: count };
}
