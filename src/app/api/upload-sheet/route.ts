import { addQuestions, getDB, mutate, uid } from "@/lib/db";
import { friendlyError } from "@/lib/ai";
import { MAX_SHEET_BYTES, readSheet, sheetToQuestions } from "@/lib/sheet";
import { authed } from "@/lib/user";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Add MCQs from an Excel (.xlsx) or CSV file. No AI is used, so it costs no AI credit.
 * Every question needs a category name (a Category column, or the name typed in the form); rows without one are not saved.
 */
async function POSTHandler(req: Request) {
  const url = new URL(req.url);
  const name = decodeURIComponent(req.headers.get("x-file-name") || "questions.csv").replace(/[\\/]/g, "_").slice(0, 200);
  if (!/\.(xlsx|csv|txt)$/i.test(name)) return Response.json({ error: "Please choose an Excel (.xlsx) or CSV file. Older .xls files: save them as .xlsx first." }, { status: 400 });
  if (Number(req.headers.get("content-length") || 0) > MAX_SHEET_BYTES) return Response.json({ error: "That file is larger than 15 MB. Please split it." }, { status: 413 });

  const buf = Buffer.from(await req.arrayBuffer());
  if (!buf.length) return Response.json({ error: "The file was empty." }, { status: 400 });
  if (buf.length > MAX_SHEET_BYTES) return Response.json({ error: "That file is larger than 15 MB. Please split it." }, { status: 413 });

  let result;
  try {
    const rows = readSheet(buf, name);
    result = sheetToQuestions(rows, url.searchParams.get("category") ?? "", [...new Set(getDB().questions.map((q) => q.subject))]);
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : friendlyError(e) }, { status: 422 });
  }
  if (!result.questions.length) {
    const why = [result.noCategory && `${result.noCategory} rows had no category name`, result.invalid && `${result.invalid} rows were missing a question, options or a valid answer`].filter(Boolean).join(" and ");
    return Response.json({ error: `No questions were saved${why ? `: ${why}` : ""}.`, noCategory: result.noCategory, invalid: result.invalid }, { status: 422 });
  }

  const docId = uid();
  const now = new Date().toISOString();
  mutate((db) => {
    db.documents.push({ id: docId, name, pages: 0, questionCount: 0, method: "sheet", uploadedAt: now });
  });
  const { added, duplicates } = addQuestions(result.questions.map((q) => ({ ...q, docId, sourceName: name })));
  mutate((db) => {
    const d = db.documents.find((x) => x.id === docId);
    if (!d) return;
    if (added.length) d.questionCount = added.length;
    else db.documents = db.documents.filter((x) => x.id !== docId); // everything was already in the bank
  });

  const byCategory = new Map<string, number>();
  for (const q of added) byCategory.set(q.subject, (byCategory.get(q.subject) ?? 0) + 1);
  return Response.json({
    id: added.length ? docId : null,
    name,
    added: added.length,
    duplicates,
    noCategory: result.noCategory,
    invalid: result.invalid,
    rows: result.rows,
    categories: [...byCategory].map(([category, count]) => ({ category, count })).sort((a, b) => b.count - a.count),
  });
}

export const POST = authed(POSTHandler);
