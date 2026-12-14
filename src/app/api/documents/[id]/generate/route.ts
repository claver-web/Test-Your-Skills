import { authed } from "@/lib/user";
import { z } from "zod";
import { consumeAi, refundAi } from "@/lib/accounts";
import { friendlyError, hasApiKey } from "@/lib/ai";
import { addQuestions, getDB } from "@/lib/db";
import { normalizeExtracted } from "@/lib/extract";
import { ExtractionSchema } from "@/lib/extract-types";
import { generateStructured } from "@/lib/llm";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const SYSTEM = `You write original multiple-choice questions for Indian government exams (UPSC, SSC, Railway, Banking, State PSC, Defence).
You are given sample questions from a student's own PDF. Write NEW questions on the same subjects and topics, matching their style, difficulty and exam pattern. Never copy a sample.
Rules: exactly 4 options; exactly one correct answer (answer_index is 0-based); factually accurate; a short explanation that teaches why the answer is right; set answer_source to "solved"; year 0 unless the sample states a year; source_label an empty string.`;

/** Agent-generated questions based on an uploaded PDF. They stay hidden from students unless "Agent questions" is switched on. */
async function POSTHandler(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!hasApiKey()) return Response.json({ error: "Add GEMINI_API_KEY (or ANTHROPIC_API_KEY) to .env.local to generate questions." }, { status: 400 });
  const body = z.object({ count: z.number().int().min(1).max(30).default(10) }).safeParse(await req.json().catch(() => ({})));
  const count = body.success ? body.data.count : 10;

  const db = getDB();
  const doc = db.documents.find((d) => d.id === id);
  if (!doc) return Response.json({ error: "Document not found" }, { status: 404 });
  const samples = db.questions.filter((q) => q.docId === id && q.source === "pdf").slice(0, 20);
  if (!samples.length) return Response.json({ error: "This PDF has no extracted questions to learn from." }, { status: 400 });

  const sampleText = samples
    .map((q, i) => `${i + 1}. [${q.subject} / ${q.topic} / ${q.difficulty}${q.exam ? ` / ${q.exam}` : ""}] ${q.text}\n   ${q.options.map((o, j) => `(${"abcdef"[j]}) ${o}`).join("  ")}`)
    .join("\n");

  await consumeAi();
  try {
    const res = await generateStructured({
      system: SYSTEM,
      prompt: `Write ${count} new MCQs based on these samples from "${doc.name}":\n\n${sampleText}`,
      schema: ExtractionSchema,
      maxTokens: 16000,
    });
    if (!res.data) {
      await refundAi();
      return Response.json({ error: res.status === "refused" ? "The AI declined this request." : "The AI did not return usable questions. Please try again." }, { status: 502 });
    }
    const hint = samples[0];
    const items = normalizeExtracted(
      res.data.questions.slice(0, count),
      { exam: hint.exam ?? undefined, subject: hint.subject },
      { source: "ai", docId: id, sourceName: `AI from: ${doc.name}`, sourceUrl: null },
    ).map((q) => ({ ...q, answerFromSource: false }));
    const { added, duplicates } = addQuestions(items);
    return Response.json({ added: added.length, duplicates, visible: getDB().settings.agentQuestions });
  } catch (e) {
    await refundAi();
    return Response.json({ error: friendlyError(e) }, { status: 502 });
  }
}

export const POST = authed(POSTHandler);
