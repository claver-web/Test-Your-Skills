import crypto from "node:crypto";
import { headers } from "next/headers";
import { requireDatabase } from "./data-dir";

/**
 * Counters shared by every server instance, kept in PostgreSQL. Each one counts events in a fixed window of time:
 * the row's `revision` is the count, which the database increases atomically.
 */
const PREFIX = "limit:";
export const HOUR = 3600_000;
export const DAY = 24 * HOUR;

const rowKey = (name: string, windowMs: number) =>
  `${PREFIX}${crypto.createHash("sha256").update(name).digest("hex").slice(0, 40)}:${windowMs}:${Math.floor(Date.now() / windowMs)}`;

/** Count one event. False when that goes over `max` for the current window. */
export async function hit(name: string, max: number, windowMs: number): Promise<boolean> {
  const { appState } = requireDatabase();
  const key = rowKey(name, windowMs);
  if (Math.random() < 0.01) await appState.deleteMany({ where: { key: { startsWith: PREFIX }, updatedAt: { lt: new Date(Date.now() - 2 * DAY) } } });
  const count = () => appState.upsert({ where: { key }, create: { key, value: {}, revision: 1 }, update: { revision: { increment: 1 } } });
  // Two first events at the same moment can both try to create the row; the second attempt then counts normally.
  const row = await count().catch((e: { code?: string }) => {
    if (e?.code === "P2002") return count();
    throw e;
  });
  return row.revision <= max;
}

/** Whether `max` is already used up, without counting anything. */
export async function isFull(name: string, max: number, windowMs: number): Promise<boolean> {
  const row = await requireDatabase().appState.findUnique({ where: { key: rowKey(name, windowMs) }, select: { revision: true } });
  return (row?.revision ?? 0) >= max;
}

/** The caller's network address. Vercel sets x-real-ip itself, so a visitor cannot choose it there. */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
}
