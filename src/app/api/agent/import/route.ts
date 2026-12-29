import { authed } from "@/lib/user";
import { z } from "zod";
import { addQuestions, getDB } from "@/lib/db";
import { DIFFICULTIES } from "@/lib/taxonomy";

export const dynamic = "force-dynamic";

const Q = z.object({
  text: z.string().min(3).max(4000),
  options: z.array(z.string().min(1).max(1000)).min(2).max(6),
  answerIndex: z.number().int().min(0),
  explanation: z.string().max(6000).default(""),
  subject: z.string().max(60),
  topic: z.string().max(80),
  difficulty: z.enum(DIFFICULTIES),
  exam: z.string().max(80).nullable(),
  year: z.number().int().nullable(),
  source: z.literal("web"),
  docId: z.null().default(null),
  sourceName: z.string().max(300),
  sourceUrl: z.string().max(2000).regex(/^https?:\/\//i).nullable(),
  answerFromSource: z.boolean(),
});

/** The browser sends these, so nothing proves they came from the agent: they are saved for this account only. */
async function POSTHandler(req: Request) {
  const body = z.object({ questions: z.array(Q).min(1).max(100) }).safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Invalid questions" }, { status: 400 });
  const valid = body.data.questions.filter((q) => q.answerIndex < q.options.length);
  const { added, duplicates } = addQuestions(valid, { share: false });
  return Response.json({ added: added.length, duplicates, visible: getDB().settings.agentQuestions });
}

export const POST = authed(POSTHandler);
