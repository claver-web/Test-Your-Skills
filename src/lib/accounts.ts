import fs from "node:fs";
import path from "node:path";
import { DATA_DIR, writeFileAtomic } from "./data-dir";
import { FREE_AI_PER_MONTH, PRICES, PRO_AI_PER_MONTH, PlanLimitError, type PriceId } from "./plans";
import { currentUserId } from "./scope";

export interface Account {
  id: string;
  email: string;
  name: string;
  image: string | null;
  createdAt: string;
  /** Pro runs until this date (ISO). Null means Free. */
  proUntil: string | null;
  usage: { month: string; used: number };
}
interface Order {
  id: string;
  userId: string;
  price: PriceId;
  amountPaise: number;
  createdAt: string;
}
interface Payment {
  id: string;
  orderId: string;
  userId: string;
  price: PriceId;
  at: string;
}
interface Store {
  users: Record<string, Account>;
  orders: Record<string, Order>;
  payments: Record<string, Payment>;
}

const FILE = path.join(DATA_DIR, "accounts.json");
const g = globalThis as unknown as { __accounts?: Store };

const load = (): Store => {
  if (g.__accounts) return g.__accounts;
  try {
    g.__accounts = { users: {}, orders: {}, payments: {}, ...JSON.parse(fs.readFileSync(FILE, "utf8")) };
  } catch {
    g.__accounts = { users: {}, orders: {}, payments: {} };
  }
  return g.__accounts!;
};
const save = (s: Store) => {
  writeFileAtomic(FILE, JSON.stringify(s));
};

export const safeId = (id: string) => id.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 80);
export const userFile = (id: string) => path.join(DATA_DIR, "users", `${safeId(id)}.json`);

const month = () => new Date().toISOString().slice(0, 7);
const ownerEmails = () =>
  (process.env.OWNER_EMAILS ?? "pythonji7@gmail.com")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

/** Create the account on first sign-in; refresh name and picture afterwards. */
export function upsertAccount(p: { id: string; email: string; name?: string | null; image?: string | null }): Account {
  const s = load();
  const existing = s.users[p.id];
  if (existing) {
    existing.email = p.email || existing.email;
    existing.name = p.name || existing.name;
    existing.image = p.image ?? existing.image;
    save(s);
    return existing;
  }
  const first = Object.keys(s.users).length === 0;
  const acct: Account = {
    id: p.id,
    email: p.email,
    name: p.name || p.email.split("@")[0],
    image: p.image ?? null,
    createdAt: new Date().toISOString(),
    proUntil: null,
    usage: { month: month(), used: 0 },
  };
  s.users[p.id] = acct;
  // Data saved before accounts existed belongs to the first person who signs in.
  const legacy = path.join(DATA_DIR, "db.json");
  if (first && fs.existsSync(legacy) && !fs.existsSync(userFile(p.id))) {
    fs.mkdirSync(path.dirname(userFile(p.id)), { recursive: true });
    fs.renameSync(legacy, userFile(p.id));
  }
  save(s);
  return acct;
}

export const listAccounts = (): Account[] => Object.values(load().users);

export const getAccount = (id: string): Account | null => load().users[id] ?? null;

export const findAccountByEmail = (email: string): Account | null => {
  const e = email.trim().toLowerCase();
  return Object.values(load().users).find((u) => u.email.toLowerCase() === e) ?? null;
};

/** Owner rights need an email someone has proven they own, so password accounts (unverified email) never qualify. */
const isOwner = (a: Account) => !a.id.startsWith("pw-") && ownerEmails().includes(a.email.toLowerCase());

/** The site owner(s) listed in OWNER_EMAILS. They can publish sample papers for every student. */
export const isAdmin = (a: Account): boolean => isOwner(a);

export const isPro = (a: Account): boolean =>
  isOwner(a) || (!!a.proUntil && new Date(a.proUntil).getTime() > Date.now());

export function aiStatus(a: Account) {
  const pro = isPro(a);
  const limit = pro ? PRO_AI_PER_MONTH : FREE_AI_PER_MONTH;
  const used = a.usage.month === month() ? a.usage.used : 0;
  return { pro, limit, used, left: Math.max(0, limit - used) };
}

/** Spend one AI use for the signed-in user, or throw PlanLimitError. */
export function consumeAi(): void {
  const s = load();
  const a = s.users[currentUserId()];
  if (!a) throw new Error("Account not found. Sign in again.");
  const st = aiStatus(a);
  if (st.left <= 0) throw new PlanLimitError(st.pro, st.limit);
  a.usage = { month: month(), used: st.used + 1 };
  save(s);
}

/** True when the signed-in user still has an AI use left (does not spend it). */
export function canUseAi(): boolean {
  const a = load().users[currentUserId()];
  return !!a && aiStatus(a).left > 0;
}

/* ───────────── billing ledger ───────────── */

export function recordOrder(o: Omit<Order, "createdAt">): void {
  const s = load();
  s.orders[o.id] = { ...o, createdAt: new Date().toISOString() };
  save(s);
}
export const getOrder = (id: string): Order | null => load().orders[id] ?? null;

/** Grant Pro for a paid order. Safe to call twice for the same payment (verify and webhook can both arrive). */
export function grantPro(paymentId: string, orderId: string): { granted: boolean; account: Account | null } {
  const s = load();
  if (s.payments[paymentId]) return { granted: false, account: s.users[s.payments[paymentId].userId] ?? null };
  const order = s.orders[orderId];
  if (!order) return { granted: false, account: null };
  const acct = s.users[order.userId];
  if (!acct) return { granted: false, account: null };
  const start = acct.proUntil && new Date(acct.proUntil).getTime() > Date.now() ? new Date(acct.proUntil) : new Date();
  start.setUTCDate(start.getUTCDate() + PRICES[order.price].days);
  acct.proUntil = start.toISOString();
  s.payments[paymentId] = { id: paymentId, orderId, userId: acct.id, price: order.price, at: new Date().toISOString() };
  save(s);
  return { granted: true, account: acct };
}

/** Give back the AI use when the AI call failed, so people are never charged for an error. */
export function refundAi(): void {
  const s = load();
  const a = s.users[currentUserId()];
  if (!a || a.usage.month !== month() || a.usage.used <= 0) return;
  a.usage.used -= 1;
  save(s);
}

/** Spend one AI use around an AI call; refund it if the call throws. */
export async function charged<T>(fn: () => Promise<T>): Promise<T> {
  consumeAi();
  try {
    return await fn();
  } catch (e) {
    refundAi();
    throw e;
  }
}
