import Link from "next/link";
import { signOutAction } from "@/app/actions";
import { Icon, type IconName } from "@/components/icon";
import { Avatar } from "@/components/site-header";
import { Badge, Card, button } from "@/components/ui";
import { aiStatus, isAdmin } from "@/lib/accounts";
import { BRAND_NAME } from "@/lib/brand";
import { currentUser } from "@/lib/user";

export const dynamic = "force-dynamic";
export const metadata = { title: "Profile" };

/** Who is signed in, their plan, everything that belongs to them, and the way out. */
export default async function ProfilePage() {
  const user = await currentUser();
  if (!user) return null; // the sign-in redirect has already happened
  const { pro, left, limit } = aiStatus(user);
  const links: { href: string; title: string; body: string; icon: IconName }[] = [
    { href: "/performance", title: "My progress", body: "Accuracy, subjects and past sessions", icon: "chart" },
    { href: "/learn", title: "Learn", body: "Short lessons, chapter by chapter", icon: "learn" },
    { href: "/library", title: "Questions", body: "Browse, search and bookmark", icon: "questions" },
    { href: "/upload", title: "Add questions", body: "From a PDF, Excel or CSV file", icon: "upload" },
    { href: "/pricing", title: "Plan and pricing", body: pro ? "You are on Pro" : "See what Pro adds", icon: "star" },
    ...(isAdmin(user) ? [{ href: "/admin", title: "Admin", body: "Sample papers and question review", icon: "admin" as const }, { href: "/admin/messages", title: "Messages", body: "From the contact form", icon: "chat" as const }] : []),
  ];
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <section className="flex flex-col items-center gap-2 rounded-[1.75rem] border border-[#4a5fd6] bg-panel p-7 text-center">
        <span className="rounded-full border-[3px] border-hi">
          <Avatar me={user} size={92} />
        </span>
        <h1 className="mt-2 text-3xl font-bold">{user.name}</h1>
        <p className="break-all text-[#d3ddf7]">{user.email}</p>
        <Badge tone={pro ? "good" : "brand"}>{pro ? "Pro plan" : "Free plan"}</Badge>
      </section>

      {!pro && (
        <Card>
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-bold">AI uses this month</h2>
            <p className="text-lg font-bold">
              {left} of {limit} left
            </p>
          </div>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full rounded-full bg-omr" style={{ width: `${(left / Math.max(1, limit)) * 100}%` }} />
          </div>
          <p className="mt-3 text-[15px] text-muted">Guru, fresh news, lessons and PDF reading use these. Practice does not.</p>
        </Card>
      )}

      <Card className="!py-2">
        <ul className="divide-y divide-line">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="group flex items-center gap-4 py-3.5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
                  <Icon name={l.icon} />
                </span>
                <span className="flex-1">
                  <span className="block text-lg font-semibold leading-snug group-hover:text-brand">{l.title}</span>
                  <span className="block text-sm text-muted">{l.body}</span>
                </span>
                <Icon name="next" className="text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      </Card>

      <form action={signOutAction}>
        <button type="submit" className={button("danger", "min-h-13 w-full text-lg")}>
          <Icon name="signOut" /> Sign out
        </button>
      </form>
      <p className="text-center text-sm text-muted">{BRAND_NAME} is an independent study app. It is not connected to any government body.</p>
    </div>
  );
}
