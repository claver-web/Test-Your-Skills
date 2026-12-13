import { authed } from "@/lib/user";
import { z } from "zod";
import { getDB, mutate } from "@/lib/db";

export const dynamic = "force-dynamic";

async function GETHandler() {
  return Response.json(getDB().settings);
}

async function POSTHandler(req: Request) {
  const body = z.object({ agentQuestions: z.boolean() }).safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Invalid settings" }, { status: 400 });
  const settings = mutate((db) => {
    db.settings.agentQuestions = body.data.agentQuestions;
    return db.settings;
  });
  return Response.json(settings);
}

export const GET = authed(GETHandler);
export const POST = authed(POSTHandler);
