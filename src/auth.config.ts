import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";

/** Settings that are safe to load in the proxy (no file access). The full setup is in auth.ts. */
export const authConfig = {
  providers: [Google],
  pages: { signIn: "/signin" },
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
} satisfies NextAuthConfig;
