import crypto from "node:crypto";
import { aiStatus, getAccount, isAdmin, type Account } from "./accounts";

/**
 * Sign-in for the mobile app. The phone opens the normal Google sign-in in a browser, and this server hands the
 * app a one-time code on the way back. The app swaps the code for a bearer token (a signed JWT) that works on every
 * API route, exactly like the web cookie does.
 */

const TOKEN_DAYS = 30;
const AUD = "examprep-mobile";

const secret = (): string => {
  const s = process.env.AUTH_SECRET;
  if (!s) throw new Error("AUTH_SECRET is not set.");
  return s;
};
const b64 = (b: Buffer | string) => Buffer.from(b).toString("base64url");
const mac = (data: string) => crypto.createHmac("sha256", secret()).update(data).digest("base64url");

export function signToken(userId: string): string {
  const now = Math.floor(Date.now() / 1000);
  const head = b64(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = b64(JSON.stringify({ sub: userId, aud: AUD, iat: now, exp: now + TOKEN_DAYS * 86400 }));
  return `${head}.${body}.${mac(`${head}.${body}`)}`;
}

/** The user id inside a valid, unexpired token, or null. */
export function verifyToken(token: string): string | null {
  const [head, body, sig] = token.split(".");
  if (!head || !body || !sig) return null;
  const want = Buffer.from(mac(`${head}.${body}`));
  const got = Buffer.from(sig);
  if (want.length !== got.length || !crypto.timingSafeEqual(want, got)) return null;
  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as { sub?: string; aud?: string; exp?: number };
    if (p.aud !== AUD || typeof p.sub !== "string" || typeof p.exp !== "number" || p.exp < Date.now() / 1000) return null;
    return p.sub;
  } catch {
    return null;
  }
}

// One-time codes: kept in memory for a minute, usable once.
const g = globalThis as unknown as { __mobileCodes?: Map<string, { userId: string; exp: number }> };
const codes = (g.__mobileCodes ??= new Map());

export function issueCode(userId: string): string {
  const now = Date.now();
  for (const [k, v] of codes) if (v.exp < now) codes.delete(k);
  const code = crypto.randomBytes(32).toString("base64url");
  codes.set(code, { userId, exp: now + 60_000 });
  return code;
}

export function takeCode(code: string): string | null {
  const hit = codes.get(code);
  codes.delete(code);
  return hit && hit.exp >= Date.now() ? hit.userId : null;
}

/**
 * Where the browser may send the code back to. Only the app's own link scheme and Expo Go's, never a web address,
 * so the sign-in cannot be used to push a code to another website.
 */
export function allowedRedirect(url: string | null): url is string {
  if (!url || url.length > 500) return false;
  try {
    return ["examprep:", "exp:", "exps:"].includes(new URL(url).protocol);
  } catch {
    return false;
  }
}

/** What the app may know about the signed-in person. */
export function publicUser(a: Account) {
  const plan = aiStatus(a);
  return { id: a.id, name: a.name, email: a.email, image: a.image ?? null, pro: plan.pro, aiLeft: plan.left, aiLimit: plan.limit, admin: isAdmin(a) };
}

export const accountById = getAccount;
