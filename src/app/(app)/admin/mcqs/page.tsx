import { notFound } from "next/navigation";
import { McqImport } from "@/components/mcq-import";
import { PageHeader } from "@/components/ui";
import { isAdmin } from "@/lib/accounts";
import { requireDatabase } from "@/lib/data-dir";
import { scoped } from "@/lib/user";

export const dynamic = "force-dynamic";
export const metadata = { title: "Question bank" };

export default scoped(async function McqsPage(_: unknown, user) {
  if (!isAdmin(user)) notFound();
  const db = requireDatabase();
  const [subjects, fromUsers, total] = await Promise.all([
    db.subject.findMany({ select: { id: true, name: true, _count: { select: { mcqs: { where: { hidden: false } }, topics: true } } } }),
    db.mcq.count({ where: { hidden: false, ownerName: { not: null } } }),
    db.mcq.count({ where: { hidden: false } }),
  ]);
  const n = (x: number) => x.toLocaleString("en-IN");
  return (
    <>
      <PageHeader title="Question bank" subtitle={`${n(total)} questions in the database. ${n(fromUsers)} were added by users. Everyone who signs in can practise them.`} />
      <McqImport />
      <h2 className="mb-3 mt-10 text-2xl font-bold">Subjects</h2>
      {total === 0 ? (
        <p className="text-muted">No questions yet. Choose a question file to add the first ones.</p>
      ) : (
        <ul className="divide-y divide-line">
          {subjects
            .filter((s) => s._count.mcqs > 0)
            .sort((a, b) => b._count.mcqs - a._count.mcqs)
            .map((s) => (
              <li key={s.id} className="flex justify-between gap-4 py-2.5">
                <span className="font-semibold">{s.name}</span>
                <span className="tabular-nums text-muted">
                  {n(s._count.mcqs)} questions, {n(s._count.topics)} topics
                </span>
              </li>
            ))}
        </ul>
      )}
    </>
  );
});
