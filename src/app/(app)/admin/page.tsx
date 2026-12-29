import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminPapers } from "@/components/admin-papers";
import { PageHeader, button } from "@/components/ui";
import { countToCheck } from "@/lib/past-papers";
import { readQueue } from "@/lib/pyq-queue";
import { isAdmin } from "@/lib/accounts";
import { getDB } from "@/lib/db";
import { listPapers } from "@/lib/shared";
import { scoped } from "@/lib/user";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sample papers" };

function AdminPage(_: unknown, user: Parameters<typeof isAdmin>[0]) {
  if (!isAdmin(user)) notFound();
  const papers = listPapers().filter((p) => p.ownerId === user.id);
  const byDoc = new Map(papers.map((p) => [p.docId, p.id]));
  const docs = [...getDB().documents]
    .filter((d) => !d.sharedId && !d.community)
    .reverse()
    .map((d) => ({ id: d.id, name: d.name, questionCount: d.questionCount, uploadedAt: d.uploadedAt, paperId: byDoc.get(d.id) ?? null }));
  return (
    <>
      <PageHeader title="Sample papers" subtitle="Uploaded questions are already available to everyone. Publish a PDF here to group its questions as a sample paper."
        actions={
          <Link href="/admin/past-papers" className={button("primary")}>
            Check past questions ({readQueue().pending.length + countToCheck()})
          </Link>
        }
      />
      <AdminPapers
        docs={docs}
        papers={listPapers().map((p) => ({ id: p.id, title: p.title, count: p.questions.length, publishedAt: p.publishedAt }))}
      />
    </>
  );
}

export default scoped(AdminPage);
