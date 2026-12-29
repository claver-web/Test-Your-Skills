import { z } from "zod";
import { authed } from "@/lib/user";
import { currentUserId } from "@/lib/scope";
import { requireDatabase } from "@/lib/data-dir";
import { createJob, view } from "@/lib/upload-jobs";
import { canUseAi, consumeAi, refundAi } from "@/lib/accounts";
import { hasApiKey } from "@/lib/ai";

export const runtime = "nodejs";
export const maxDuration = 300;
export const dynamic = "force-dynamic";

async function POSTHandler(request: Request) {
  const parsed = z.object({ pathname: z.string().min(1).max(500) }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid uploaded PDF." }, { status: 400 });

  const upload = await requireDatabase().blobUpload.findFirst({
    where: { pathname: parsed.data.pathname, userId: currentUserId() },
  });
  if (!upload) return Response.json({ error: "That private PDF upload was not found." }, { status: 404 });

  const useAi = hasApiKey() && await canUseAi();
  if (useAi) await consumeAi();
  try {
    const hints = upload.hints as { exam?: string; subject?: string; year?: number };
    const job = await createJob(upload.pathname, upload.name, hints, useAi);
    if (useAi && !job.useAi) await refundAi(); // too long for AI reading, so it was not used
    await requireDatabase().blobUpload.delete({ where: { pathname: upload.pathname } });
    return Response.json({ job: view(job) });
  } catch (error) {
    if (useAi) {
      await refundAi();
    }
    await requireDatabase().blobUpload.delete({ where: { pathname: upload.pathname } }).catch(() => undefined);
    return Response.json({
      error: "Could not open this PDF. It may be damaged or password protected." +
        (error instanceof Error && error.message ? ` (${error.message})` : ""),
    }, { status: 400 });
  }
}

export const POST = authed(POSTHandler);
