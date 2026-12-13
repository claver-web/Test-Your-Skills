import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "./auth.config";

const { auth } = NextAuth(authConfig);

/** Local development only: skip Google sign-in when DEV_LOGIN_EMAIL is set. Never active in production builds. */
const devBypass = () => process.env.NODE_ENV === "development" && !!process.env.DEV_LOGIN_EMAIL;

/**
 * Quick redirect for people who are not signed in. This is only a convenience: every page and every API route
 * checks the session again before it touches any data.
 */
export default auth((req) => {
  if (devBypass() || req.auth) return;
  const url = req.nextUrl.clone();
  url.pathname = "/signin";
  url.search = "";
  if (req.nextUrl.pathname !== "/") url.searchParams.set("next", req.nextUrl.pathname + req.nextUrl.search);
  return NextResponse.redirect(url);
});

export const config = {
  // Skip the API (routes answer 401 themselves), the sign-in page, static files and the Next internals.
  matcher: ["/((?!api|signin|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
