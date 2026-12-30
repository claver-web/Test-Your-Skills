/** Brings the live database up to date before a production build goes out. If it fails, the build stops and the old site stays up. */
import { spawnSync } from "node:child_process";

if (process.env.VERCEL && process.env.VERCEL_ENV !== "production") {
  console.log("Preview build: the database is left alone.");
  process.exit(0);
}
if (!process.env.DATABASE_URL_POOLED && !process.env.DATABASE_URL) {
  if (process.env.VERCEL) {
    console.error("DATABASE_URL is not available to the build, so the database cannot be updated.");
    process.exit(1);
  }
  console.log("No database set: skipping migrations.");
  process.exit(0);
}
const env = { ...process.env, DATABASE_URL: process.env.DATABASE_URL || process.env.DATABASE_URL_POOLED, DATABASE_URL_POOLED: process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL };
const prisma = (...args) => {
  const r = spawnSync("npx", ["--no-install", "prisma", ...args], { env, encoding: "utf8" });
  // Prisma names the database host in its output; the build log does not need it.
  const out = `${r.stdout}${r.stderr}`.replace(/postgres(ql)?:\/\/\S+/g, "<database>").replace(/ at "[^"]+"/g, "");
  console.log(out.trim());
  return { ok: r.status === 0, out };
};

let r = prisma("migrate", "deploy");
if (!r.ok && r.out.includes("P3005")) {
  // The first tables were made without Prisma's history. Record that step as done, then apply what is new.
  if (!prisma("migrate", "resolve", "--applied", "20261214000000_postgres_blob_persistence").ok) process.exit(1);
  r = prisma("migrate", "deploy");
}
process.exit(r.ok ? 0 : 1);
