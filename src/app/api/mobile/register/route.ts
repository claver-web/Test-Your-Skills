import { publicUser, signToken } from "@/lib/mobile-auth";
import { AuthError, registerPassword } from "@/lib/passwords";

export const dynamic = "force-dynamic";

/** Create an email + password account from the app and sign it in. */
export async function POST(req: Request) {
  try {
    const acct = await registerPassword(await req.json().catch(() => null));
    return Response.json({ token: signToken(acct.id), user: publicUser(acct) });
  } catch (e) {
    if (e instanceof AuthError) return Response.json({ error: e.message }, { status: e.status });
    throw e;
  }
}
