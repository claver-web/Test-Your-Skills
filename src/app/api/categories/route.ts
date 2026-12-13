import { z } from "zod";
import { myCategories } from "@/lib/community";
import { getDB } from "@/lib/db";
import { authed } from "@/lib/user";

export const dynamic = "force-dynamic";

function categories() {
  return Response.json({ categories: myCategories(getDB()), defaultAccess: "free", options: ["free"] });
}

export const GET = authed(categories);

// Older clients may still submit category preferences.
export const POST = authed(async (req) => {
  const body = z.union([
    z.object({ subject: z.string().min(1), access: z.literal("free") }),
    z.object({ defaultAccess: z.literal("free") }),
  ]).safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Uploaded MCQs are free for everyone to practise." }, { status: 400 });
  return categories();
});
