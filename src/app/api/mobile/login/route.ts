import { z } from "zod";
import { publicUser, signToken } from "@/lib/mobile-auth";
import { AuthError, verifyPassword } from "@/lib/passwords";

export const dynamic = "force-dynamic";

/** The app signs in with email and password and gets the same bearer token the Google flow gives. */
export async function POST(req: Request) {
  const p = z.object({ email: z.string().max(200), password: z.string().max(128) }).safeParse(await req.json().catch(() => null));
  if (!p.success) return Response.json({ error: "Enter your email and password." }, { status: 400 });
  try {
    const acct = await verifyPassword(p.data.email, p.data.password);
    if (!acct) return Response.json({ error: "That email and password do not match. If you joined with Google, use Continue with Google." }, { status: 401 });
    return Response.json({ token: signToken(acct.id), user: publicUser(acct) });
  } catch (e) {
    if (e instanceof AuthError) return Response.json({ error: e.message }, { status: e.status });
    throw e;
  }
}
