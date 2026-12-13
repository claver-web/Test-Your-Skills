import { authed } from "@/lib/user";
import { z } from "zod";
import { submitQuiz } from "@/lib/learn";

export const dynamic = "force-dynamic";

const Body = z.object({
  kind: z.enum(["chapter", "revision"]),
  results: z.array(z.object({ chapterId: z.string(), correct: z.number().int().min(0).max(100), total: z.number().int().min(1).max(100) })).min(1).max(60),
});

async function POSTHandler(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request" }, { status: 400 });
  return Response.json(submitQuiz(parsed.data.kind, parsed.data.results));
}

export const POST = authed(POSTHandler);
