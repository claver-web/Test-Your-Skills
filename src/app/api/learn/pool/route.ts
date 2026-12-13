import { authed } from "@/lib/user";
import { getTrack } from "@/lib/curriculum";
import { getDB } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Revision test pool: quiz questions from chapters of a track the student has already studied. */
async function GETHandler(req: Request) {
  const trackId = new URL(req.url).searchParams.get("track") ?? "";
  const t = getTrack(trackId);
  if (!t) return Response.json({ error: "Unknown subject" }, { status: 400 });
  const { learn } = getDB();
  const items = t.chapters
    .filter((c) => learn.progress[c.id] && learn.lessons[c.id])
    .flatMap((c) => learn.lessons[c.id].quiz.map((q) => ({ chapterId: c.id, chapter: c.title, question: q.question, options: q.options, answer_index: q.answer_index, explanation: q.explanation, level: q.level })));
  // shuffle and cap at 15
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return Response.json({ items: items.slice(0, 15) });
}

export const GET = authed(GETHandler);
