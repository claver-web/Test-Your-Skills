import { authed } from "@/lib/user";
import { filterQuestions, getDB, parseFilters, practiceFacets } from "@/lib/db";

export const dynamic = "force-dynamic";

/** GET /api/questions?subject=&topic=&exam=&year=&q=&page=&pageSize=&facets=1 */
async function GETHandler(req: Request) {
  const sp = new URL(req.url).searchParams;
  const db = getDB();
  const filters = parseFilters(sp);
  const all = filterQuestions(db, filters);
  const page = Math.max(1, Number(sp.get("page")) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(sp.get("pageSize")) || 20));
  const bm = new Set(db.bookmarks);
  const items = all.slice((page - 1) * pageSize, page * pageSize).map(({ community, ...q }) => ({ ...q, community: community && { ownerName: community.ownerName, access: community.access }, bookmarked: bm.has(q.id), note: db.notes[q.id] ?? "" }));
  return Response.json({
    total: all.length,
    page,
    pageSize,
    items,
    ...(sp.get("facets") === "1" ? { facets: practiceFacets(db) } : {}),
  });
}

export const GET = authed(GETHandler);
