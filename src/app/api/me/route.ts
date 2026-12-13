import { publicUser } from "@/lib/mobile-auth";
import { currentUser, authed } from "@/lib/user";

export const dynamic = "force-dynamic";

/** The signed-in person and their plan. */
async function GETHandler() {
  const user = await currentUser();
  return user ? Response.json({ user: publicUser(user) }) : Response.json({ error: "Sign in to continue." }, { status: 401 });
}

export const GET = authed(GETHandler);
