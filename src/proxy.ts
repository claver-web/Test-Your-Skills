import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "./auth.config";

const { auth } = NextAuth(authConfig);

/** Pages anyone can read. */
const PUBLIC = new Set(["/welcome", "/about", "/privacy", "/terms"]);

/** Local development only: skip Google sign-in when DEV_LOGIN_EMAIL is set. Never active in production builds. */
const devBypass = () => process.env.NODE_ENV === "development" && !!process.env.DEV_LOGIN_EMAIL;

/**
 * People who are not signed in see the public home page at "/", and are sent to sign in from everywhere else. This is only a convenience: every page and every API route
 * checks the session again before it touches any data.
 */
export default auth((req) => {
  if (devBypass() || req.auth || PUBLIC.has(req.nextUrl.pathname)) return;
  const url = req.nextUrl.clone();
  if (url.pathname === "/") {
    url.pathname = "/welcome";
    return NextResponse.rewrite(url);
  }
  url.pathname = "/signin";
  url.search = "";
  url.searchParams.set("next", req.nextUrl.pathname + req.nextUrl.search);
  return NextResponse.redirect(url);
});

export const config = {
  // Skip the API (routes answer 401 themselves), the sign-in page, static files and the Next internals.
  matcher: ["/((?!api|signin|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
