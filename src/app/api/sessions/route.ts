import { authed } from "@/lib/user";
import { z } from "zod";
import { createSession } from "@/lib/sessions";

export const dynamic = "force-dynamic";

const Body = z.object({
  filters: z
    .object({
      exam: z.string().optional(),
      subject: z.string().optional(),
      subjects: z.array(z.string().max(80)).max(50).optional(),
      topic: z.string().optional(),
      difficulty: z.string().optional(),
      year: z.number().int().optional(),
      docId: z.string().optional(),
      source: z.string().optional(),
      bookmarked: z.boolean().optional(),
      q: z.string().max(80).optional(),
    })
    .default({}),
  count: z.number().int().min(1).max(200).default(10),
  mode: z.enum(["practice", "test"]).default("practice"),
  durationMin: z.number().min(1).max(300).optional(),
  negativeMarking: z.number().min(0).max(1).optional(),
  pool: z.enum(["all", "unattempted", "wrong", "weak"]).default("all"),
  title: z.string().max(120).optional(),
  questionIds: z.array(z.string()).max(200).optional(),
});

async function POSTHandler(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request" }, { status: 400 });
  const out = createSession(parsed.data);
  if ("error" in out) return Response.json(out, { status: 422 });
  return Response.json({ id: out.id, count: out.questionIds.length });
}

export const POST = authed(POSTHandler);
