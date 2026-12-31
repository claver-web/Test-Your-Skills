import { newsView } from "@/lib/news";
import { newsPage } from "@/lib/news-view";
import { authed } from "@/lib/user";

export const dynamic = "force-dynamic";

/** GET /api/news?scope=india|world&period=today|week|all&saved=1&page=1 : the story list, newest first, without the full text. */
async function GETHandler(req: Request) {
  const sp = new URL(req.url).searchParams;
  return Response.json(
    newsPage({
      scope: sp.get("scope") === "world" ? "world" : "india",
      period: newsView(sp.get("period"), "all"),
      page: Math.max(1, Number(sp.get("page")) || 1),
      saved: sp.get("saved") === "1",
    }),
  );
}

export const GET = authed(GETHandler);
