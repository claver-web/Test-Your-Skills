import { unpublish } from "@/lib/shared";
import { adminAuthed } from "@/lib/user";

export const dynamic = "force-dynamic";

/** Take a sample paper away from every student. Their own PDFs and uploads are not touched. */
async function DELETEHandler(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!unpublish(id)) return Response.json({ error: "That paper is not published." }, { status: 404 });
  return Response.json({ ok: true });
}

export const DELETE = adminAuthed(DELETEHandler);
