import { z } from "zod";
import { getAccount } from "@/lib/accounts";
import { publicUser, signToken, takeCode } from "@/lib/mobile-auth";

export const dynamic = "force-dynamic";

/** The app trades the one-time code from /mobile-login for a bearer token. */
export async function POST(req: Request) {
  const parsed = z.object({ code: z.string().min(10).max(200), verifier: z.string().min(10).max(200) }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request" }, { status: 400 });
  const userId = await takeCode(parsed.data.code, parsed.data.verifier);
  const account = userId ? await getAccount(userId) : null;
  if (!account) return Response.json({ error: "This sign-in link expired. Please try again." }, { status: 401 });
  return Response.json({ token: signToken(account.id), user: publicUser(account) });
}
