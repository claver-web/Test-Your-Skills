import { z } from "zod";
import { mockExams, startMock } from "@/lib/mock";
import { authed } from "@/lib/user";

export const dynamic = "force-dynamic";

/** Every exam with its stages, and how much of each paper can be set today. */
export const GET = authed(() => Response.json({ exams: mockExams() }));

const id = z.string().max(40);
const Body = z.object({ exam: id, stage: id, paper: id, size: z.enum(["quick", "half", "full"]).default("quick") });

export const POST = authed(async (req: Request) => {
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return Response.json({ error: "Choose an exam and a paper." }, { status: 400 });
  const s = startMock(p.data.exam, p.data.stage, p.data.paper, p.data.size);
  if ("error" in s) return Response.json(s, { status: 422 });
  return Response.json({ id: s.id, count: s.questionIds.length });
});
