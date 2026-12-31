import { z } from "zod";
import { requireDatabase } from "@/lib/data-dir";
import { DAY, HOUR, clientIp, hit } from "@/lib/limits";

export const dynamic = "force-dynamic";

const Body = z.object({
  name: z.string().trim().min(1, "Please write your name.").max(100),
  email: z.email("Please check your email address.").max(200),
  exam: z.string().trim().max(60).default(""),
  message: z.string().trim().min(5, "Please write your message.").max(3000, "Please keep the message under 3,000 letters."),
  /** People never see this field. Programs that fill in every field do. */
  website: z.string().max(500).default(""),
});

/** The contact form on the About page. Anyone can use it, so it is limited per visitor and in all. */
export async function POST(req: Request) {
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return Response.json({ error: p.error.issues[0]?.message ?? "Please fill in the form." }, { status: 400 });
  const { website, ...data } = p.data;
  if (website) return Response.json({ ok: true });
  try {
    if (!(await hit(`contact:${await clientIp()}`, 5, HOUR)) || !(await hit("contact:all", 300, DAY))) return Response.json({ error: "Too many messages just now. Please try again later." }, { status: 429 });
    await requireDatabase().contactMessage.create({ data });
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Your message could not be sent. Please try again in a little while." }, { status: 500 });
  }
}
