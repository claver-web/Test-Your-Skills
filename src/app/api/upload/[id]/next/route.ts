import { authed } from "@/lib/user";
import { friendlyError } from "@/lib/ai";
import { runNextPart, view } from "@/lib/upload-jobs";

export const runtime = "nodejs";
export const maxDuration = 300;
export const dynamic = "force-dynamic";

/** Reads the next slice (about 10%) of an uploaded PDF and saves its questions. Call again until status is "done". */
async function POSTHandler(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  try {
    return Response.json({ job: view(await runNextPart(id)) });
  } catch (e) {
    return Response.json({ error: friendlyError(e) }, { status: 500 });
  }
}

export const POST = authed(POSTHandler);
