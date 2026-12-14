import { authed } from "@/lib/user";
import { z } from "zod";
import { friendlyError } from "@/lib/ai";
import { consumeAi, refundAi } from "@/lib/accounts";
import { runPyqAgent } from "@/lib/agent";
import { ndjson } from "@/lib/ndjson";
import { currentUserId } from "@/lib/scope";
import { flushPersistence } from "@/lib/persistence";

export const runtime = "nodejs";
export const maxDuration = 300;
export const dynamic = "force-dynamic";

const Body = z.object({
  exam: z.string().min(2).max(80),
  year: z.number().int().min(1990).max(2100).optional(),
  subject: z.string().max(60).optional(),
  topic: z.string().max(80).optional(),
  count: z.number().int().min(1).max(25).default(10),
});

async function POSTHandler(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Enter at least an exam name (e.g. SSC CGL)." }, { status: 400 });
  await consumeAi();
  return ndjson(async (send) => {
    try {
      await runPyqAgent(parsed.data, send);
    } catch (e) {
      await refundAi();
      send({ type: "error", message: friendlyError(e) });
    }
  }, () => flushPersistence(currentUserId()));
}

export const POST = authed(POSTHandler);
