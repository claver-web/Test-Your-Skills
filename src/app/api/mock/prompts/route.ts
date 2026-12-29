import { getExam } from "@/lib/exams";
import { shuffle } from "@/lib/sessions";
import { authed } from "@/lib/user";
import { PROMPT_SETS } from "@/lib/written";

export const dynamic = "force-dynamic";

/** GET /api/mock/prompts?exam=&stage=&set= : a fresh set of written or interview questions. */
export const GET = authed((req: Request) => {
  const sp = new URL(req.url).searchParams;
  const exam = getExam(sp.get("exam") ?? "");
  const stage = exam?.stages.find((s) => s.id === sp.get("stage"));
  const chosen = stage && (stage.kind === "written" || stage.kind === "interview") ? stage.sets.find((s) => s.id === sp.get("set")) : undefined;
  if (!exam || !stage || !chosen) return Response.json({ error: "Choose an exam and a stage from the list." }, { status: 404 });
  const { prompts, ...set } = PROMPT_SETS[chosen.id];
  // An interview always opens the way a real one does.
  const first = set.kind === "interview" ? prompts.slice(0, 1) : [];
  return Response.json({ ...set, title: `${exam.name} ${stage.name}`, prompts: [...first, ...shuffle(prompts.slice(first.length))].slice(0, set.ask) });
});
