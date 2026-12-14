import { authed } from "@/lib/user";
import { cancelJob } from "@/lib/upload-jobs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Stop reading a PDF. Questions already saved stay in the bank. */
async function DELETEHandler(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  return await cancelJob(id) ? Response.json({ ok: true }) : Response.json({ error: "Not found" }, { status: 404 });
}

export const DELETE = authed(DELETEHandler);
