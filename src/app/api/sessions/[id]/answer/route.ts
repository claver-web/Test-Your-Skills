import { authed } from "@/lib/user";
import { z } from "zod";
import { recordAnswer } from "@/lib/sessions";

export const dynamic = "force-dynamic";

const Body = z.object({
  qid: z.string(),
  selected: z.number().int().min(0).max(5).nullable(),
  timeSec: z.number().min(0).max(36000).default(0),
  flagged: z.boolean().optional(),
  leave: z.boolean().optional(),
});

async function POSTHandler(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request" }, { status: 400 });
  const { qid, selected, timeSec, flagged, leave } = parsed.data;
  const r = recordAnswer(id, qid, selected, timeSec, flagged, leave);
  if ("error" in r) return Response.json({ error: r.error }, { status: r.error === "Not found" ? 404 : 409 });
  const { session, q } = r;
  // Reveal immediately only in practice mode and only when an option was actually chosen.
  if (session.mode === "practice" && session.answers[qid]?.selected !== null && session.answers[qid]?.selected !== undefined) {
    return Response.json({
      selected: session.answers[qid].selected,
      reveal: { answerIndex: q.answerIndex, explanation: q.explanation, answerFromSource: q.answerFromSource },
    });
  }
  return Response.json({ saved: true });
}

export const POST = authed(POSTHandler);
