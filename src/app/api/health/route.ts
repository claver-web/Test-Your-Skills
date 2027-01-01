import { requireDatabase } from "@/lib/data-dir";

export const dynamic = "force-dynamic";

/** Whether the site and its database are up, and how long one trip to the database takes. Holds no private data. */
export async function GET() {
  try {
    const prisma = requireDatabase();
    const trips: number[] = [];
    for (let i = 0; i < 4; i++) {
      const t = performance.now();
      await prisma.$queryRaw`SELECT 1`;
      trips.push(Math.round(performance.now() - t));
    }
    // The first trip also opens the connection.
    return Response.json({ ok: true, region: process.env.VERCEL_REGION ?? "local", databaseMs: Math.min(...trips.slice(1)) });
  } catch {
    return Response.json({ ok: false }, { status: 503 });
  }
}
