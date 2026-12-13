import { authed } from "@/lib/user";
import { z } from "zod";
import { mutate } from "@/lib/db";
import { retract } from "@/lib/community";

export const dynamic = "force-dynamic";

const Body = z.object({
  bookmarked: z.boolean().optional(),
  note: z.string().max(2000).optional(),
});

/** PATCH /api/questions/:id  { bookmarked?, note? } */
async function PATCHHandler(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid body" }, { status: 400 });
  const { bookmarked, note } = parsed.data;
  const result = mutate((db) => {
    if (!db.questions.some((q) => q.id === id)) return null;
    if (bookmarked !== undefined) {
      const has = db.bookmarks.includes(id);
      if (bookmarked && !has) db.bookmarks.push(id);
      if (!bookmarked && has) db.bookmarks = db.bookmarks.filter((x) => x !== id);
    }
    if (note !== undefined) {
      if (note.trim()) db.notes[id] = note.trim();
      else delete db.notes[id];
    }
    return { bookmarked: db.bookmarks.includes(id), note: db.notes[id] ?? "" };
  });
  if (!result) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(result);
}

async function DELETEHandler(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  retract([id]); // only removes it from the community pool when this account added it
  mutate((db) => {
    db.questions = db.questions.filter((q) => q.id !== id);
    db.bookmarks = db.bookmarks.filter((x) => x !== id);
    delete db.notes[id];
  });
  return Response.json({ ok: true });
}

export const PATCH = authed(PATCHHandler);
export const DELETE = authed(DELETEHandler);
