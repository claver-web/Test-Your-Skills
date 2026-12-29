import crypto from "node:crypto";
import { aiStatus, getAccount, isAdmin, type Account } from "./accounts";
import { requireDatabase } from "./data-dir";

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

// One-time codes live in PostgreSQL, because the request that swaps a code may reach a different server instance than
// the one that made it. Only a hash is stored, so reading the table does not reveal a usable code.
const CODE_MS = 60_000;
const CODE_PREFIX = "mobile-code:";
const codeKey = (code: string) => CODE_PREFIX + crypto.createHash("sha256").update(code).digest("hex");

const fingerprint = (verifier: string) => crypto.createHash("sha256").update(verifier).digest("base64url");

/** A secret for the app to keep, and its fingerprint to send through the browser. */
export function newVerifier(): { verifier: string; challenge: string } {
  const verifier = crypto.randomBytes(32).toString("base64url");
  return { verifier, challenge: fingerprint(verifier) };
}
export const isChallenge = (c: string | null): c is string => !!c && /^[\w-]{43}$/.test(c);

export async function issueCode(userId: string, challenge: string): Promise<string> {
  const { appState } = requireDatabase();
  await appState.deleteMany({ where: { key: { startsWith: CODE_PREFIX }, updatedAt: { lt: new Date(Date.now() - CODE_MS) } } });
  const code = crypto.randomBytes(32).toString("base64url");
  await appState.create({ data: { key: codeKey(code), value: { userId, challenge, exp: Date.now() + CODE_MS } } });
  return code;
}

export async function takeCode(code: string, verifier: string): Promise<string | null> {
  const { appState } = requireDatabase();
  const key = codeKey(code);
  const row = await appState.findUnique({ where: { key } });
  if (!row) return null;
  // Deleting is what claims the code: if two requests race, only one of them deletes the row.
  if ((await appState.deleteMany({ where: { key } })).count !== 1) return null;
  const { userId, challenge, exp } = row.value as { userId: string; challenge?: string; exp: number };
  return exp >= Date.now() && challenge === fingerprint(verifier) ? userId : null;
}

/**
 * Where the browser may send the code back to: the app's own link scheme, and Expo Go's during development only.
 * An exp: link can open anyone's project, so on the live site it would hand the code to a stranger.
 */
export function allowedRedirect(url: string | null): url is string {
  if (!url || url.length > 500) return false;
  try {
    const { protocol } = new URL(url);
    return protocol === "examprep:" || (process.env.NODE_ENV === "development" && ["exp:", "exps:"].includes(protocol));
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
