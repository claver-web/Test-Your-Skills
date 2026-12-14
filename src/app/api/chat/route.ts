import { authed } from "@/lib/user";
import { z } from "zod";
import { friendlyError } from "@/lib/ai";
import { consumeAi, refundAi } from "@/lib/accounts";
import { runChat } from "@/lib/chat";
import { ndjson } from "@/lib/ndjson";
import { currentUserId } from "@/lib/scope";
import { flushPersistence } from "@/lib/persistence";

export const runtime = "nodejs";
export const maxDuration = 300;
export const dynamic = "force-dynamic";

const Body = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(8000) }))
    .min(1)
    .max(40),
  context: z
    .object({ questionId: z.string().optional(), sessionId: z.string().optional(), page: z.string().max(60).optional() })
    .optional(),
});

async function POSTHandler(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request" }, { status: 400 });
  // The API requires the first message to come from the user.
  const msgs = parsed.data.messages;
  const first = msgs.findIndex((m) => m.role === "user");
  if (first < 0) return Response.json({ error: "Invalid request" }, { status: 400 });

  await consumeAi(); // one AI use per message; a limit error becomes a 402 before anything streams
  return ndjson(async (send) => {
    try {
      await runChat(msgs.slice(first), parsed.data.context, (e) => send(e));
      send({ t: "done" });
    } catch (e) {
      await refundAi();
      send({ t: "error", v: friendlyError(e) });
    }
  }, () => flushPersistence(currentUserId()));
}

export const POST = authed(POSTHandler);
