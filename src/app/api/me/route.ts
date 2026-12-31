import { friendlyError } from "@/lib/ai";
import { publicUser } from "@/lib/mobile-auth";
import { currentUser } from "@/lib/user";

export const dynamic = "force-dynamic";

/** The signed-in person and their plan. The phone app asks this at every start, so it reads the account and nothing else. */
export async function GET() {
  try {
    const user = await currentUser();
    return user ? Response.json({ user: publicUser(user) }) : Response.json({ error: "Sign in to continue." }, { status: 401 });
  } catch (e) {
    return Response.json({ error: friendlyError(e) }, { status: 500 });
  }
}
