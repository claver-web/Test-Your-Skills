import { loadSessionView } from "@/lib/session-view";
import { authed } from "@/lib/user";

export const dynamic = "force-dynamic";

/** A practice or test session with the questions the student may see (answers stay hidden until allowed). */
async function GETHandler(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const view = loadSessionView(id);
  return view ? Response.json(view) : Response.json({ error: "Not found" }, { status: 404 });
}

export const GET = authed(GETHandler);
