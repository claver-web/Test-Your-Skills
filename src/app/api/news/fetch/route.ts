import { z } from "zod";
import { authed } from "@/lib/user";
import { consumeAi, refundAi } from "@/lib/accounts";
import { friendlyError, hasApiKey } from "@/lib/ai";
import { fetchNews, freshFetch } from "@/lib/news";
import { ndjson } from "@/lib/ndjson";
import { currentUserId } from "@/lib/scope";
import { flushPersistence } from "@/lib/persistence";

export const runtime = "nodejs";
export const maxDuration = 300;
export const dynamic = "force-dynamic";

const Body = z.object({
  scope: z.enum(["india", "world"]),
  period: z.enum(["today", "week"]).default("today"),
});

/** The agent searches the news, writes study notes and makes questions. Costs one AI use per fetch. */
async function POSTHandler(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Choose India or World." }, { status: 400 });
  const { scope, period } = parsed.data;
  if (!hasApiKey()) return Response.json({ error: "News needs an AI key. Add GEMINI_API_KEY (or ANTHROPIC_API_KEY) to .env.local." }, { status: 400 });

  // Pressing the button again soon after would only repeat the same stories, so it is free.
  const last = freshFetch(scope, period);
  if (last) return ndjson(async (send) => send({ type: "done", fresh: true, at: last, stories: 0, questions: 0 }));

  await consumeAi();
  return ndjson(async (send) => {
    try {
      const out = await fetchNews(scope, period, (message) => send({ type: "status", message }));
      send({ type: "done", fresh: false, ...out });
    } catch (e) {
      await refundAi();
      send({ type: "error", message: friendlyError(e) });
    }
  }, () => flushPersistence(currentUserId()));
}

export const POST = authed(POSTHandler);
