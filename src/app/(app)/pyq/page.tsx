import { scoped } from "@/lib/user";
import Link from "next/link";
import { AgentToggle } from "@/components/agent-toggle";
import { PyqAgent } from "@/components/pyq-agent";
import { Card, PageHeader, button } from "@/components/ui";
import { hasApiKey } from "@/lib/ai";
import { getDB, visibleQuestions } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Previous years" };

function PyqPage() {
  const db = getDB();
  // exam -> year -> { count, subjects }
  const tree = new Map<string, Map<number | "unknown", { count: number; subjects: Map<string, number> }>>();
  for (const q of visibleQuestions(db)) {
    if (!q.exam && !q.year) continue;
    const exam = q.exam ?? "Unspecified exam";
    const year = q.year ?? "unknown";
    const ys = tree.get(exam) ?? new Map();
    const cell = ys.get(year) ?? { count: 0, subjects: new Map() };
    cell.count++;
    cell.subjects.set(q.subject, (cell.subjects.get(q.subject) ?? 0) + 1);
    ys.set(year, cell);
    tree.set(exam, ys);
  }
  const exams = [...tree.entries()].sort((a, b) => [...b[1].values()].reduce((n, c) => n + c.count, 0) - [...a[1].values()].reduce((n, c) => n + c.count, 0));

  return (
    <>
      <PageHeader title="Previous years" subtitle="See which exam and year each question came from, and practise one paper at a time." />

      <details className="mb-6">
        <summary className="cursor-pointer text-sm font-semibold text-muted hover:text-ink">Advanced</summary>
        <div className="mt-3">
          <AgentToggle initial={db.settings.agentQuestions} agentCount={db.questions.filter((q) => q.source !== "pdf").length} />
        </div>
      </details>

      <div className="space-y-6">
        <section aria-labelledby="by-year">
          <h2 id="by-year" className="mb-3 text-lg font-bold text-ink">
            Your PYQs by exam &amp; year
          </h2>
          {exams.length === 0 ? (
            <Card>
              <p className="text-sm text-muted">
                No question in your bank has an exam or year yet. When a PDF mentions where questions came from (e.g. &ldquo;SSC CGL 2019&rdquo;) it is detected automatically. You can also set the exam and year while uploading, or fetch questions with the agent below.
              </p>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {exams.map(([exam, years]) => (
                <Card key={exam}>
                  <h3 className="mb-3 text-lg font-semibold">{exam}</h3>
                  <ul className="divide-y divide-line">
                    {[...years.entries()]
                      .sort((a, b) => (b[0] === "unknown" ? -1 : a[0] === "unknown" ? 1 : Number(b[0]) - Number(a[0])))
                      .map(([year, cell]) => {
                        const qs = new URLSearchParams();
                        if (exam !== "Unspecified exam") qs.set("exam", exam);
                        if (year !== "unknown") qs.set("year", String(year));
                        const top = [...cell.subjects.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
                        return (
                          <li key={String(year)} className="flex items-center justify-between gap-3 py-2.5">
                            <div className="min-w-0">
                              <Link href={`/library?${qs}`} className="font-medium hover:text-brand">
                                {year === "unknown" ? "Year not stated" : year} <span className="text-sm font-normal text-muted">· {cell.count} questions</span>
                              </Link>
                              <div className="truncate text-xs text-muted">{top.map(([s, n]) => `${s} ${n}`).join(" · ")}</div>
                            </div>
                            <Link href={`/practice?${qs}`} className={button("secondary", "shrink-0 px-3 py-1.5")}>
                              Practise
                            </Link>
                          </li>
                        );
                      })}
                  </ul>
                </Card>
              ))}
            </div>
          )}
        </section>

        <PyqAgent hasKey={hasApiKey()} />
      </div>
    </>
  );
}

export default scoped(PyqPage);
