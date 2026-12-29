import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { findAccountByEmail, getAccount, upsertAccount, type Account } from "./accounts";
import { DATA_DIR, writeFileAtomic } from "./data-dir";

/**
 * Email + password accounts. Passwords are never stored: only a salted scrypt hash, in data/credentials.json,
 * kept apart from the account records. These accounts have ids starting with "pw-" so they can be told apart from
 * Google ones (Google verifies the email, we do not, so a password account never gets owner/admin rights).
 */

interface Cred {
  userId: string;
  salt: string;
  hash: string;
}
const FILE = path.join(DATA_DIR, "credentials.json");
const g = globalThis as unknown as { __creds?: Record<string, Cred>; __loginFails?: Map<string, { n: number; until: number }> };

const load = (): Record<string, Cred> => {
  if (g.__creds) return g.__creds;
  try {
    g.__creds = JSON.parse(fs.readFileSync(FILE, "utf8"));
  } catch {
    g.__creds = {};
  }
  return g.__creds!;
};

export const PASSWORD_ACCOUNT_PREFIX = "pw-";
export const isPasswordAccount = (id: string) => id.startsWith(PASSWORD_ACCOUNT_PREFIX);

const normEmail = (e: string) => e.trim().toLowerCase();
const KEYLEN = 64;
const hashPw = (password: string, salt: string) => crypto.scryptSync(password.normalize("NFKC"), salt, KEYLEN).toString("hex");

const registerSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(60, "That name is too long."),
  email: z.string().trim().toLowerCase().max(200).pipe(z.email("Enter a valid email address.")),
  password: z.string().min(8, "Use at least 8 characters for the password.").max(128, "That password is too long."),
});

export class AuthError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

// Open sign-up can be scripted, so cap new accounts per hour across the whole site.
const signups: number[] = [];
const MAX_SIGNUPS_PER_HOUR = 30;

/** Create an account. Throws AuthError with a message that is safe to show. */
export function registerPassword(input: unknown): Account {
  const now = Date.now();
  while (signups.length && signups[0] < now - 3600_000) signups.shift();
  if (signups.length >= MAX_SIGNUPS_PER_HOUR) throw new AuthError("Too many new accounts right now. Please try again later.", 429);
  const p = registerSchema.safeParse(input);
  if (!p.success) throw new AuthError(p.error.issues[0]?.message ?? "Check the details and try again.");
  const { name, email, password } = p.data;
  const creds = load();
  if (creds[email] || findAccountByEmail(email)) throw new AuthError("An account with this email already exists. Sign in instead, or use Google if you signed up with it.", 409);
  const salt = crypto.randomBytes(16).toString("hex");
  const userId = PASSWORD_ACCOUNT_PREFIX + crypto.randomUUID();
  creds[email] = { userId, salt, hash: hashPw(password, salt) };
  writeFileAtomic(FILE, JSON.stringify(creds));
  signups.push(now);
  return upsertAccount({ id: userId, email, name });
}

// Slow down guessing: 8 wrong passwords for one email locks it for 15 minutes.
const fails = () => (g.__loginFails ??= new Map());
const MAX_FAILS = 8;
const LOCK_MS = 15 * 60_000;

/** A ready-made login for trying the app. It works under `npm run dev`, or when the server is started with TEST_LOGIN=on. Never set that on a public site: the password is weak. */
const TEST_LOGIN = { id: PASSWORD_ACCOUNT_PREFIX + "test", name: "Test", email: "test@gmail.com", password: "test123" };

/** The account for a correct email + password, or null. Throws AuthError (429) when locked out. */
export function verifyPassword(emailRaw: string, password: string): Account | null {
  const email = normEmail(emailRaw);
  if ((process.env.NODE_ENV === "development" || process.env.TEST_LOGIN === "on") && email === TEST_LOGIN.email && password === TEST_LOGIN.password) {
    return getAccount(TEST_LOGIN.id) ?? upsertAccount({ id: TEST_LOGIN.id, email, name: TEST_LOGIN.name });
  }
  const f = fails();
  const rec = f.get(email);
  if (rec && rec.n >= MAX_FAILS && rec.until > Date.now()) throw new AuthError("Too many wrong attempts. Try again in a few minutes.", 429);
  const c = load()[email];
  // Hash even when the email is unknown, so timing does not reveal which emails exist.
  const salt = c?.salt ?? "0".repeat(32);
  const got = Buffer.from(hashPw(String(password).slice(0, 128), salt), "hex");
  const want = Buffer.from(c?.hash ?? "0".repeat(KEYLEN * 2), "hex");
  const ok = !!c && got.length === want.length && crypto.timingSafeEqual(got, want);
  if (!ok) {
    const n = rec && rec.until > Date.now() ? rec.n + 1 : 1;
    f.set(email, { n, until: Date.now() + LOCK_MS });
    return null;
  }
  f.delete(email);
  return getAccount(c.userId);
}
