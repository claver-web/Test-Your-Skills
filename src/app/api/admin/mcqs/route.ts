import { z } from "zod";
import { catalogQuestions, saveCatalog } from "@/lib/catalog";
import { requireDatabase } from "@/lib/data-dir";
import { currentUserId } from "@/lib/scope";
import { DIFFICULTIES } from "@/lib/taxonomy";
import type { Question } from "@/lib/types";
import { adminAuthed } from "@/lib/user";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const Row = z
  .object({
    id: z.string().min(1).max(80),
    hash: z.string().regex(/^[0-9a-f]{40}$/),
    text: z.string().trim().min(1).max(4000),
    options: z.array(z.string().trim().min(1).max(1000)).min(2).max(6),
    answerIndex: z.number().int().min(0),
    explanation: z.string().max(6000).default(""),
    subject: z.string().trim().min(1).max(60),
    topic: z.string().trim().min(1).max(80),
    difficulty: z.enum(DIFFICULTIES),
    exam: z.string().max(80).nullable(),
    year: z.number().int().min(1950).max(2100).nullable(),
    sourceName: z.string().max(300),
    answerFromSource: z.boolean(),
  })
  .refine((q) => q.answerIndex < q.options.length);
const Body = z.object({ questions: z.array(Row).min(1).max(500) });

/** The owner adds past-paper MCQs to the bank, a few hundred at a time. Sending the same file twice adds nothing twice. */
export const POST = adminAuthed(async (req: Request) => {
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return Response.json({ error: `This file is not in the right format (${p.error.issues[0]?.path.join(".") || "questions"}).` }, { status: 400 });
  const add = p.data.questions.map((q): Question => ({ ...q, source: "pdf", docId: null, sourceUrl: null, createdAt: "" }));
  const added = await requireDatabase().$transaction((tx) => saveCatalog(tx, { add, hide: [] }, currentUserId()), { timeout: 30_000 });
  return Response.json({ added, skipped: add.length - added });
});

export const GET = adminAuthed(() => Response.json({ total: catalogQuestions().length }));
