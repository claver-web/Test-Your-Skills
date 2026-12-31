import { z } from "zod";
import { consumeAi, refundAi } from "@/lib/accounts";
import { friendlyError, hasApiKey } from "@/lib/ai";
import { getDB, mutate } from "@/lib/db";
import { moreQuestions } from "@/lib/news";
import { authed } from "@/lib/user";

export const runtime = "nodejs";
export const maxDuration = 300;
export const dynamic = "force-dynamic";

const Body = z.object({ ids: z.array(z.string().max(80)).min(1).max(20) });

/** The AI writes about ten new questions from the stories on show. Costs one AI use. */
async function POSTHandler(req: Request) {
  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Get the news first, then create questions from it." }, { status: 400 });
  if (!hasApiKey()) return Response.json({ error: "Creating questions needs an AI key." }, { status: 400 });
  const wanted = new Set(body.data.ids);
  // Work on copies, so nothing half-done is saved if the AI fails.
  const stories = (getDB().news ?? []).filter((n) => wanted.has(n.id)).slice(0, 5).map((n) => ({ ...n }));
  if (!stories.length) return Response.json({ error: "Those stories were not found." }, { status: 404 });

  await consumeAi();
  try {
    const ids = await moreQuestions(stories);
    if (!ids.length) {
      await refundAi();
      return Response.json({ error: "The AI could not write new questions this time. Please try again." }, { status: 502 });
    }
    const byId = new Map(stories.map((n) => [n.id, n.questionIds]));
    mutate((db) => {
      for (const n of db.news ?? []) n.questionIds = byId.get(n.id) ?? n.questionIds;
    });
    return Response.json({ ids });
  } catch (e) {
    await refundAi();
    return Response.json({ error: friendlyError(e) }, { status: 502 });
  }
}

export const POST = authed(POSTHandler);
