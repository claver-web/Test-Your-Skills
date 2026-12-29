import crypto from "node:crypto";
import { z } from "zod";
import { findAccountByEmail, getAccount, upsertAccount, type Account } from "./accounts";
import { requireDatabase } from "./data-dir";
import { clientIp, hit, HOUR, isFull } from "./limits";

/**
 * Email + password accounts. Passwords are never stored: only a salted scrypt hash in PostgreSQL,
 * kept apart from the account records. These accounts have ids starting with "pw-" so they can be told apart from
 * Google ones (Google verifies the email, we do not, so a password account never gets owner/admin rights).
 */

interface Cred {
  userId: string;
  salt: string;
  hash: string;
}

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

// Open sign-up can be scripted, so new accounts are limited per network address, with a wide limit for the whole site.
const SIGNUPS_PER_IP = 5;
const SIGNUPS_PER_SITE = 200;

/** Create an account. Throws AuthError with a message that is safe to show. */
export async function registerPassword(input: unknown): Promise<Account> {
  const p = registerSchema.safeParse(input);
  if (!p.success) throw new AuthError(p.error.issues[0]?.message ?? "Check the details and try again.");
  const { name, email, password } = p.data;
  if (!(await hit(`signup-ip:${await clientIp()}`, SIGNUPS_PER_IP, HOUR)) || !(await hit("signup-site", SIGNUPS_PER_SITE, HOUR))) {
    throw new AuthError("Too many new accounts right now. Please try again later.", 429);
  }
  if (await requireDatabase().passwordCredential.findUnique({ where: { email } }) || await findAccountByEmail(email)) throw new AuthError("An account with this email already exists. Sign in instead, or use Google if you signed up with it.", 409);
  const salt = crypto.randomBytes(16).toString("hex");
  const userId = PASSWORD_ACCOUNT_PREFIX + crypto.randomUUID();
  const prisma = requireDatabase();
  try {
    await prisma.passwordCredential.create({ data: { email, userId, salt, hash: hashPw(password, salt) } });
    const account = await upsertAccount({ id: userId, email, name });
    return account;
  } catch (error) {
    await prisma.passwordCredential.deleteMany({ where: { email, userId } });
    if ((error as { code?: string })?.code === "P2002") {
      throw new AuthError("An account with this email already exists. Sign in instead, or use Google if you signed up with it.", 409);
    }
    throw error;
  }
}

// Slow down guessing. The strict limit is for one address trying one email, so a stranger cannot lock the owner out; the
// wider ones stop one address trying many emails, and many addresses trying one email.
const LOCK_MS = 15 * 60_000;
const failLimits = (email: string, ip: string): [string, number][] => [
  [`login:${email}|${ip}`, 8],
  [`login-ip:${ip}`, 40],
  [`login-email:${email}`, 100],
];

/** A ready-made login for trying the app. It works under `npm run dev`, or when the server is started with TEST_LOGIN=on. Never set that on a public site: the password is weak. */
const TEST_LOGIN = { id: PASSWORD_ACCOUNT_PREFIX + "test", name: "Test", email: "test@gmail.com", password: "test123" };

/** The account for a correct email + password, or null. Throws AuthError (429) when locked out. */
export async function verifyPassword(emailRaw: string, password: string): Promise<Account | null> {
  const email = normEmail(emailRaw);
  if ((process.env.NODE_ENV === "development" || process.env.TEST_LOGIN === "on") && email === TEST_LOGIN.email && password === TEST_LOGIN.password) {
    return getAccount(TEST_LOGIN.id) ?? upsertAccount({ id: TEST_LOGIN.id, email, name: TEST_LOGIN.name });
  }
  const limits = failLimits(email, await clientIp());
  if ((await Promise.all(limits.map(([name, max]) => isFull(name, max, LOCK_MS)))).some(Boolean)) throw new AuthError("Too many wrong attempts. Try again in a few minutes.", 429);
  const c = await requireDatabase().passwordCredential.findUnique({ where: { email } });
  // Hash even when the email is unknown, so timing does not reveal which emails exist.
  const salt = c?.salt ?? "0".repeat(32);
  const got = Buffer.from(hashPw(String(password).slice(0, 128), salt), "hex");
  const want = Buffer.from(c?.hash ?? "0".repeat(KEYLEN * 2), "hex");
  const ok = !!c && got.length === want.length && crypto.timingSafeEqual(got, want);
  if (!ok) {
    await Promise.all(limits.map(([name, max]) => hit(name, max, LOCK_MS)));
    return null;
  }
  return getAccount(c.userId);
}
