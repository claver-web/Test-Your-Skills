import { notFound } from "next/navigation";
import { Empty, PageHeader, fmtDate } from "@/components/ui";
import { isAdmin } from "@/lib/accounts";
import { requireDatabase } from "@/lib/data-dir";
import { scoped } from "@/lib/user";

export const dynamic = "force-dynamic";
export const metadata = { title: "Messages" };

/** What people sent through the contact form, newest first. Only the owner can open this. */
export default scoped(async function Messages(_: unknown, user) {
  if (!isAdmin(user)) notFound();
  const list = await requireDatabase().contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  return (
    <>
      <PageHeader title="Messages" subtitle="Sent from the form on the About page." />
      {!list.length ? (
        <Empty title="No messages yet" body="When someone writes to you, it appears here." />
      ) : (
        <ul className="space-y-4">
          {list.map((m) => (
            <li key={m.id} className="rounded-2xl bg-surface p-5">
              <p className="flex flex-wrap gap-x-4 text-muted">
                <b className="text-ink">{m.name}</b>
                <a href={`mailto:${m.email}`} className="text-brand hover:underline">
                  {m.email}
                </a>
                {m.exam && <span>{m.exam}</span>}
                <span>{fmtDate(m.createdAt.toISOString())}</span>
              </p>
              <p className="mt-2 whitespace-pre-line break-words text-lg">{m.message}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}, { quick: true });
