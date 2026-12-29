import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getAccount } from "@/lib/accounts";
import { allowedRedirect, isChallenge, issueCode } from "@/lib/mobile-auth";

export const dynamic = "force-dynamic";

/**
 * The mobile app opens this address in the phone's browser. If the person is not signed in yet they go through the
 * normal Google sign-in first, then land back here and are sent to the app with a one-time code.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const redirect = url.searchParams.get("redirect");
  if (!allowedRedirect(redirect)) return new Response("Invalid app link.", { status: 400 });
  const challenge = url.searchParams.get("challenge");
  if (!isChallenge(challenge)) return new Response("This version of the app is too old to sign in with Google. Please install the latest one.", { status: 400 });

  const id = (await auth())?.user?.id;
  const account = id ? await getAccount(id) : null;
  if (!account) {
    const back = new URL("/signin", url);
    back.searchParams.set("next", url.pathname + url.search);
    return NextResponse.redirect(back);
  }
  const to = new URL(redirect);
  to.searchParams.set("code", await issueCode(account.id, challenge));
  return NextResponse.redirect(to.toString());
}
