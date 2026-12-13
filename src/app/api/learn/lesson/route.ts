import { authed } from "@/lib/user";
import { z } from "zod";
import { friendlyError } from "@/lib/ai";
import { PlanLimitError } from "@/lib/plans";
import { getChapter } from "@/lib/curriculum";
import { deleteLesson, ensureLesson } from "@/lib/learn";
import { SEED_LESSONS } from "@/lib/seed-lessons";

export const runtime = "nodejs";
export const maxDuration = 300;
export const dynamic = "force-dynamic";

const Body = z.object({ id: z.string(), regenerate: z.boolean().optional() });

/** Prepare (generate or load) a lesson. Idempotent: returns quickly when cached. */
async function POSTHandler(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success || !getChapter(parsed.data.id)) return Response.json({ error: "Unknown chapter" }, { status: 400 });
  try {
    if (parsed.data.regenerate && !SEED_LESSONS[parsed.data.id]) deleteLesson(parsed.data.id);
    await ensureLesson(parsed.data.id);
    return Response.json({ ok: true });
  } catch (e) {
    if (e instanceof PlanLimitError) return Response.json({ error: e.message, code: e.code }, { status: 402 });
    return Response.json({ error: friendlyError(e) }, { status: 502 });
  }
}

export const POST = authed(POSTHandler);
