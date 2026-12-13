import { authed } from "@/lib/user";
import { z } from "zod";
import { submitDrill } from "@/lib/learn";

export const dynamic = "force-dynamic";

const Body = z.object({ kind: z.string().max(40), correct: z.number().int().min(0).max(200), total: z.number().int().min(1).max(200) });

async function POSTHandler(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request" }, { status: 400 });
  return Response.json(submitDrill(parsed.data.kind, parsed.data.correct, parsed.data.total));
}

export const POST = authed(POSTHandler);
