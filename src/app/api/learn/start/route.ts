import { authed } from "@/lib/user";
import { z } from "zod";
import { getChapter } from "@/lib/curriculum";
import { markStarted } from "@/lib/learn";

export const dynamic = "force-dynamic";

async function POSTHandler(req: Request) {
  const parsed = z.object({ chapterId: z.string() }).safeParse(await req.json().catch(() => null));
  if (!parsed.success || !getChapter(parsed.data.chapterId)) return Response.json({ error: "Unknown chapter" }, { status: 400 });
  markStarted(parsed.data.chapterId);
  return Response.json({ ok: true });
}

export const POST = authed(POSTHandler);
