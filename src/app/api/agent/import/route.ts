import { authed } from "@/lib/user";
import { z } from "zod";
import { addQuestions, getDB } from "@/lib/db";
import { DIFFICULTIES } from "@/lib/taxonomy";

export const dynamic = "force-dynamic";

const Q = z.object({
  text: z.string().min(3),
  options: z.array(z.string().min(1)).min(2).max(6),
  answerIndex: z.number().int().min(0),
  explanation: z.string().default(""),
  subject: z.string(),
  topic: z.string(),
  difficulty: z.enum(DIFFICULTIES),
  exam: z.string().nullable(),
  year: z.number().int().nullable(),
  source: z.literal("web"),
  docId: z.null().default(null),
  sourceName: z.string(),
  sourceUrl: z.string().nullable(),
  answerFromSource: z.boolean(),
});

async function POSTHandler(req: Request) {
  const body = z.object({ questions: z.array(Q).min(1).max(100) }).safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Invalid questions" }, { status: 400 });
  const valid = body.data.questions.filter((q) => q.answerIndex < q.options.length);
  const { added, duplicates } = addQuestions(valid);
  return Response.json({ added: added.length, duplicates, visible: getDB().settings.agentQuestions });
}

export const POST = authed(POSTHandler);
