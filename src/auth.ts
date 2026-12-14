import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "./auth.config";
import { upsertAccount } from "./lib/accounts";
import { AuthError, verifyPassword } from "./lib/passwords";

declare module "next-auth" {
  interface Session {
    user: { id: string; name?: string | null; email?: string | null; image?: string | null };
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    ...authConfig.providers,
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(c) {
        try {
          const acct = await verifyPassword(String(c?.email ?? ""), String(c?.password ?? ""));
          return acct ? { id: acct.id, name: acct.name, email: acct.email } : null;
        } catch (e) {
          if (e instanceof AuthError) return null;
          throw e;
        }
      },
    }),
  ],
  callbacks: {
    /** Only Google accounts with a verified email may sign in. */
    async signIn({ profile, account }) {
      if (account?.provider === "credentials") return true; // already checked in authorize()
      if (!profile?.sub || !profile.email || profile.email_verified === false) return false;
      await upsertAccount({ id: profile.sub, email: profile.email, name: profile.name, image: profile.picture as string | undefined });
      return true;
    },
    /** Remember Google's stable user id in the session cookie. */
    jwt({ token, profile, user, account }) {
      if (profile?.sub) token.uid = profile.sub;
      else if (account?.provider === "credentials" && user?.id) token.uid = user.id;
      return token;
    },
    session({ session, token }) {
      if (typeof token.uid === "string") session.user.id = token.uid;
      return session;
    },
  },
});
