import { authed } from "@/lib/user";
import { getDB } from "@/lib/db";
import { computeStats } from "@/lib/stats";

export const dynamic = "force-dynamic";

async function GETHandler() {
  return Response.json(computeStats(getDB()));
}

export const GET = authed(GETHandler, { quick: true });
