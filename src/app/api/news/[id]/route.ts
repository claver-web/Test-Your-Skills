import { z } from "zod";
import { getDB, mutate } from "@/lib/db";
import { authed } from "@/lib/user";

export const dynamic = "force-dynamic";

/** One story for reader mode, with its question ids. */
async function GETHandler(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const n = (getDB().news ?? []).find((x) => x.id === id);
  return n ? Response.json({ ...n, saved: !!getDB().savedNews?.includes(id) }) : Response.json({ error: "Not found" }, { status: 404 });
}

export const GET = authed(GETHandler);

/** Save a story to read again, or take it off the saved list. */
async function POSTHandler(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const body = z.object({ saved: z.boolean() }).safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Invalid request" }, { status: 400 });
  if (!(getDB().news ?? []).some((x) => x.id === id)) return Response.json({ error: "Not found" }, { status: 404 });
  mutate((db) => {
    const others = (db.savedNews ?? []).filter((x) => x !== id);
    db.savedNews = body.data.saved ? [...others, id] : others;
  });
  return Response.json({ saved: body.data.saved });
}

export const POST = authed(POSTHandler);
