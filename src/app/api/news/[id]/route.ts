import { getDB } from "@/lib/db";
import { authed } from "@/lib/user";

export const dynamic = "force-dynamic";

/** One story for reader mode, with its question ids. */
async function GETHandler(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const n = (getDB().news ?? []).find((x) => x.id === id);
  return n ? Response.json(n) : Response.json({ error: "Not found" }, { status: 404 });
}

export const GET = authed(GETHandler);
