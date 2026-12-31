import { prisma } from "./data-dir";

/** How many questions there are, rounded down to a hundred. */
export async function questionCount(): Promise<string> {
  const n = await prisma.mcq.count({ where: { hidden: false } }).catch(() => 6400);
  return `${(Math.floor(n / 100) * 100).toLocaleString("en-IN")}+`;
}
