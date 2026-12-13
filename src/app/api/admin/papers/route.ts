import { z } from "zod";
import { publishDoc } from "@/lib/shared";
import { adminAuthed } from "@/lib/user";

export const dynamic = "force-dynamic";

/** Publish (or update) one of the admin's PDFs as a sample paper that every student receives. */
async function POSTHandler(req: Request) {
  const parsed = z.object({ docId: z.string().min(1).max(100) }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request" }, { status: 400 });
  const out = publishDoc(parsed.data.docId);
  if ("error" in out) return Response.json(out, { status: 422 });
  return Response.json(out);
}

export const POST = adminAuthed(POSTHandler);
