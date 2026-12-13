import { getDB } from "@/lib/db";
import { authed } from "@/lib/user";

export const dynamic = "force-dynamic";
const PAGE_SIZE = 20;

/** GET /api/news?scope=india|world&page=1 : the story list, newest first, without the full text. */
async function GETHandler(req: Request) {
  const sp = new URL(req.url).searchParams;
  const scope = sp.get("scope") === "world" ? "world" : "india";
  const page = Math.max(1, Number(sp.get("page")) || 1);
  const all = (getDB().news ?? [])
    .filter((n) => n.scope === scope)
    .sort((a, b) => b.date.localeCompare(a.date) || b.fetchedAt.localeCompare(a.fetchedAt));
  const items = all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((n) => ({
    id: n.id,
    date: n.date,
    scope: n.scope,
    category: n.category,
    title: n.title,
    summary: n.summary,
    questions: n.questionIds.length,
  }));
  return Response.json({ items, total: all.length, pages: Math.max(1, Math.ceil(all.length / PAGE_SIZE)), page, recentQuestionIds: all.slice(0, 15).flatMap((n) => n.questionIds) });
}

export const GET = authed(GETHandler);
