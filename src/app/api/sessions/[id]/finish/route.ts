import { authed } from "@/lib/user";
import { finishSession } from "@/lib/sessions";

export const dynamic = "force-dynamic";

async function POSTHandler(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const s = finishSession(id);
  if (!s) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ ok: true });
}

export const POST = authed(POSTHandler);
