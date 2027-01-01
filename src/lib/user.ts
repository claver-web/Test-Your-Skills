import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache, type ReactNode } from "react";
import { auth } from "@/auth";
import { getAccount, isAdmin, upsertAccount, type Account } from "./accounts";
import { friendlyError } from "./ai";
import { PlanLimitError } from "./plans";
import { verifyToken } from "./mobile-auth";
import { runAs } from "./scope";
import { syncShared } from "./shared";
import { initializePersistence, flushPersistence, readState, type SavedState } from "./persistence";

/** Who the cookie or token says is asking. It is signed, so no database is needed, but the account may be gone: use currentUser to be sure. */
const signedInId = cache(async (): Promise<string | null> => {
  // The mobile app sends a bearer token instead of a cookie.
  const bearer = (await headers()).get("authorization");
  if (bearer?.startsWith("Bearer ")) return verifyToken(bearer.slice(7).trim());
  return (await auth())?.user?.id ?? null;
});

/** The signed-in account, or null. A page asks several times while it renders; the database is asked once. */
export const currentUser = cache(async (): Promise<Account | null> => {
  if (process.env.NODE_ENV === "development" && process.env.DEV_LOGIN_EMAIL) {
    // Local testing only. The x-dev-user header picks which fake person to act as.
    const who = ((await headers()).get("x-dev-user") || "me").replace(/[^a-z0-9]/gi, "").slice(0, 20) || "me";
    const id = "dev-" + createHash("sha1").update(who).digest("hex").slice(0, 12);
    return (await getAccount(id)) ?? upsertAccount({ id, email: who === "me" ? process.env.DEV_LOGIN_EMAIL : `${who}@dev.local`, name: who });
  }
  const id = await signedInId();
  return id ? getAccount(id) : null;
});

/** The account and its study record, read at the same time because each trip to the database takes a while. */
async function whoAndWhat(): Promise<{ user: Account | null; state?: SavedState }> {
  const id = await signedInId();
  const [user, state] = await Promise.all([currentUser(), id ? readState(id) : undefined]);
  return { user, state: user && user.id === id ? state : undefined };
}

interface ScopeOptions {
  /** For read-only pages that show figures and never a list of questions. See initializePersistence. */
  quick?: boolean;
}

/** Wrap a route handler so it only runs for a signed-in user, with that user's data in scope. */
export function authed<C = unknown>(handler: (req: Request, ctx: C) => Promise<Response> | Response, { quick }: ScopeOptions = {}) {
  return async (req: Request, ctx: C): Promise<Response> => {
    let user: Account | null;
    let state: SavedState | undefined;
    try {
      ({ user, state } = await whoAndWhat());
    } catch (e) {
      return Response.json(
        { error: !process.env.DATABASE_URL_POOLED ? "DATABASE_URL_POOLED is required. Configure PostgreSQL before using the app." : friendlyError(e) },
        { status: !process.env.DATABASE_URL_POOLED ? 503 : 500 },
      );
    }
    if (!user) return Response.json({ error: "Sign in to continue." }, { status: 401 });
    const { id } = user;
    try {
      return await runAs(id, async () => {
        await initializePersistence(id, { quick, state });
        if (!quick) syncShared(); // needs the whole bank
        try {
          return await handler(req, ctx);
        } finally {
          await flushPersistence(id);
        }
      });
    } catch (e) {
      if (e instanceof PlanLimitError) return Response.json({ error: e.message, code: e.code }, { status: 402 });
      return Response.json({ error: friendlyError(e) }, { status: 500 });
    }
  };
}

/** Wrap a page so it redirects to /signin when signed out and reads the signed-in user's data when signed in. */
export function scoped<P = unknown>(render: (props: P, user: Account) => ReactNode | Promise<ReactNode>, { quick }: ScopeOptions = {}) {
  return async function ScopedPage(props: P) {
    const { user, state } = await whoAndWhat();
    if (!user) redirect("/signin");
    return runAs(user.id, async () => {
      await initializePersistence(user.id, { quick, state });
      if (!quick) syncShared(); // needs the whole bank
      try {
        return await render(props, user);
      } finally {
        await flushPersistence(user.id);
      }
    });
  };
}

/** Like authed(), but only for the site owner(s) listed in OWNER_EMAILS. */
export function adminAuthed<C = unknown>(handler: (req: Request, ctx: C) => Promise<Response> | Response) {
  const run = authed(handler);
  return async (req: Request, ctx: C): Promise<Response> => {
    let user: Account | null;
    try {
      user = await currentUser();
    } catch (e) {
      return Response.json(
        { error: !process.env.DATABASE_URL_POOLED ? "DATABASE_URL_POOLED is required. Configure PostgreSQL before using the app." : friendlyError(e) },
        { status: !process.env.DATABASE_URL_POOLED ? 503 : 500 },
      );
    }
    if (!user) return Response.json({ error: "Sign in to continue." }, { status: 401 });
    if (!isAdmin(user)) return Response.json({ error: "Only the site admin can do this." }, { status: 403 });
    return run(req, ctx);
  };
}
