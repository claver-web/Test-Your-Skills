import { FREE_AI_PER_MONTH, PRICES, PRO_AI_PER_MONTH, PlanLimitError, SITE_AI_PER_DAY, type PriceId } from "./plans";
import { currentUserId } from "./scope";
import { requireDatabase } from "./data-dir";
import { DAY, hit } from "./limits";

export interface Account {
  id: string;
  email: string;
  name: string;
  image: string | null;
  createdAt: string;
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

const month = () => new Date().toISOString().slice(0, 7);
const accountCache = (globalThis as unknown as { __accountCache?: Map<string, Account> }).__accountCache ??= new Map();
const ownerEmails = () =>
  (process.env.OWNER_EMAILS ?? "pythonji7@gmail.com")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

function toAccount(row: {
  id: string; email: string; name: string; image: string | null; createdAt: Date;
  proUntil: Date | null; usageMonth: string; usageUsed: number;
}): Account {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    image: row.image,
    createdAt: row.createdAt.toISOString(),
    proUntil: row.proUntil?.toISOString() ?? null,
    usage: { month: row.usageMonth, used: row.usageUsed },
  };
}

export async function upsertAccount(p: { id: string; email: string; name?: string | null; image?: string | null }): Promise<Account> {
  const prisma = requireDatabase();
  const email = p.email.trim().toLowerCase();
  const row = await prisma.account.upsert({
    where: { id: p.id },
    create: {
      id: p.id,
      email,
      name: p.name || email.split("@")[0],
      image: p.image ?? null,
      usageMonth: month(),
    },
    update: {
      email: email || undefined,
      name: p.name || undefined,
      image: p.image ?? undefined,
    },
  });
  const account = toAccount(row);
  accountCache.set(account.id, account);
  return account;
}

export const listAccounts = async (): Promise<Account[]> => {
  const accounts = (await requireDatabase().account.findMany({ orderBy: { createdAt: "asc" } })).map(toAccount);
  accounts.forEach((account) => accountCache.set(account.id, account));
  return accounts;
};

export const getAccount = async (id: string): Promise<Account | null> => {
  const row = await requireDatabase().account.findUnique({ where: { id } });
  if (!row) return null;
  const account = toAccount(row);
  accountCache.set(id, account);
  return account;
};

export const findAccountByEmail = async (email: string): Promise<Account | null> => {
  const row = await requireDatabase().account.findFirst({ where: { email: { equals: email.trim(), mode: "insensitive" } } });
  if (!row) return null;
  const account = toAccount(row);
  accountCache.set(account.id, account);
  return account;
};

export const cachedAccount = (id: string): Account | null => accountCache.get(id) ?? null;

const isOwner = (a: Account) => !a.id.startsWith("pw-") && ownerEmails().includes(a.email.toLowerCase());
export const isAdmin = (a: Account): boolean => isOwner(a);

export const isPro = (a: Account): boolean =>
  isOwner(a) || (!!a.proUntil && new Date(a.proUntil).getTime() > Date.now());

export function aiStatus(a: Account) {
  const pro = isPro(a);
  const limit = pro ? PRO_AI_PER_MONTH : FREE_AI_PER_MONTH;
  const used = a.usage.month === month() ? a.usage.used : 0;
  return { pro, limit, used, left: Math.max(0, limit - used) };
}

export async function consumeAi(): Promise<void> {
  const prisma = requireDatabase();
  const id = currentUserId();
  const thisMonth = month();
  for (let attempt = 0; attempt < 5; attempt++) {
    const row = await prisma.account.findUnique({ where: { id } });
    if (!row) throw new Error("Account not found. Sign in again.");
    const account = toAccount(row);
    const status = aiStatus(account);
    if (status.left <= 0) throw new PlanLimitError(status.pro, status.limit);
    if (attempt === 0 && !(await hit("ai-site", SITE_AI_PER_DAY, DAY))) throw new Error("The AI is very busy today. Please try again tomorrow.");
    const used = row.usageMonth === thisMonth ? row.usageUsed : 0;
    const result = await prisma.account.updateMany({
      where: { id, usageMonth: row.usageMonth, usageUsed: row.usageUsed },
      data: { usageMonth: thisMonth, usageUsed: used + 1 },
    });
    if (result.count === 1) {
      account.usage = { month: thisMonth, used: used + 1 };
      accountCache.set(id, account);
      return;
    }
  }
  throw new Error("AI usage changed repeatedly. Please try again.");
}

export async function canUseAi(): Promise<boolean> {
  const account = await getAccount(currentUserId());
  return !!account && aiStatus(account).left > 0;
}

export async function recordOrder(o: { id: string; userId: string; price: PriceId; amountPaise: number }): Promise<void> {
  await requireDatabase().order.upsert({
    where: { id: o.id },
    create: o,
    update: { userId: o.userId, price: o.price, amountPaise: o.amountPaise },
  });
}

export const getOrder = async (id: string): Promise<Order | null> => {
  const row = await requireDatabase().order.findUnique({ where: { id } });
  return row ? { ...row, createdAt: row.createdAt.toISOString() } as Order : null;
};

export async function grantPro(paymentId: string, orderId: string): Promise<{ granted: boolean; account: Account | null }> {
  const prisma = requireDatabase();
  try {
    return await prisma.$transaction(async (tx) => {
      const existing = await tx.payment.findUnique({ where: { id: paymentId } });
      if (existing) {
        const current = await tx.account.findUnique({ where: { id: existing.userId } });
        return { granted: false, account: current ? toAccount(current) : null };
      }
      const order = await tx.order.findUnique({ where: { id: orderId } });
      if (!order) return { granted: false, account: null };
      const acct = await tx.account.findUnique({ where: { id: order.userId } });
      if (!acct) return { granted: false, account: null };
      const currentEnd = acct.proUntil && acct.proUntil.getTime() > Date.now() ? acct.proUntil : new Date();
      const newEnd = new Date(currentEnd);
      newEnd.setUTCDate(newEnd.getUTCDate() + PRICES[order.price as PriceId].days);
      await tx.payment.create({
        data: { id: paymentId, orderId, userId: acct.id, price: order.price, at: new Date() },
      });
      const updated = await tx.account.update({ where: { id: acct.id }, data: { proUntil: newEnd } });
      const account = toAccount(updated);
      accountCache.set(account.id, account);
      return { granted: true, account };
    });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
      const account = payment ? await getAccount(payment.userId) : null;
      return { granted: false, account };
    }
    throw error;
  }
}

export async function refundAi(): Promise<void> {
  const prisma = requireDatabase();
  const id = currentUserId();
  const acct = await prisma.account.findUnique({ where: { id } });
  if (!acct || acct.usageMonth !== month() || acct.usageUsed <= 0) return;
  await prisma.account.update({ where: { id }, data: { usageUsed: { decrement: 1 } } });
}

export async function charged<T>(fn: () => Promise<T>): Promise<T> {
  await consumeAi();
  try {
    return await fn();
  } catch (e) {
    await refundAi();
    throw e;
  }
}
