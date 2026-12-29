import { z } from "zod";
import { addQuestions } from "@/lib/db";
import { settleRows } from "@/lib/past-papers";
import { settle } from "@/lib/pyq-queue";
import { adminAuthed } from "@/lib/user";

export const dynamic = "force-dynamic";

const Body = z.object({ ids: z.array(z.string().max(80)).min(1).max(500), approve: z.boolean() });

/** The admin approves found questions (they join the shared bank and Mock test) or rejects them. */
export const POST = adminAuthed(async (req: Request) => {
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return Response.json({ error: "Select at least one question." }, { status: 400 });
  // Ids of questions from official papers look like "row:123"; the rest are web finds.
  const rows = p.data.ids.filter((id) => /^row:\d+$/.test(id)).map((id) => Number(id.slice(4)));
  const settled = settleRows(rows, p.data.approve);
  const web = p.data.ids.filter((id) => !id.startsWith("row:"));
  const picked = web.length ? settle(web, p.data.approve) : [];
  const added = p.data.approve && picked.length ? addQuestions(picked.map((x) => x.q)).added.length : 0;
  return Response.json({ added: added + (p.data.approve ? settled : 0), removed: picked.length + settled });
});
