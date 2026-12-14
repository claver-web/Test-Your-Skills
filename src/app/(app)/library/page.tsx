import { scoped } from "@/lib/user";
import { AgentToggle } from "@/components/agent-toggle";
import { visibleQuestions } from "@/lib/db";
import Link from "next/link";
import { Suspense } from "react";
import { DocList } from "@/components/doc-list";
import { Filters } from "@/components/filters";
import { Pagination } from "@/components/pagination";
import { QuestionList } from "@/components/question-list";
import { Empty, PageHeader, button } from "@/components/ui";
import { practiceHref, queryQuestions } from "@/lib/view";

export const dynamic = "force-dynamic";
export const metadata = { title: "Questions" };
const PAGE_SIZE = 15;

async function LibraryPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const { db, total, page, pages, items, facets, params } = queryQuestions(sp, PAGE_SIZE);

  if (!visibleQuestions(db).length) {
    return (
      <>
        <PageHeader title="Questions" subtitle="Questions from the PDFs you add are sorted here by subject and topic." />
        <Empty title="No questions yet" body="Add a PDF of MCQs. We read it and sort every question by subject and topic." href="/upload" cta="Add a PDF" />
      </>
    );
  }

  const agentCount = db.questions.filter((q) => q.source !== "pdf").length;

  // subject -> topics tree (counts)
  const tree = new Map<string, { topic: string; count: number }[]>();
  for (const t of facets.topics) {
    const arr = tree.get(t.subject) ?? [];
    arr.push({ topic: t.value, count: t.count });
    tree.set(t.subject, arr);
  }

  return (
    <>
      <PageHeader
        title="Questions"
        subtitle={`${visibleQuestions(db).length} questions in ${facets.subjects.length} ${facets.subjects.length === 1 ? "subject" : "subjects"}`}
        actions={
          <>
            <Link href={practiceHref(params)} className={button("primary")}>
              Practise {total === visibleQuestions(db).length ? "these" : `these ${total}`}
            </Link>
            <Link href="/upload" className={button("secondary")}>
              Add a PDF
            </Link>
          </>
        }
      />
      <p className="-mt-4 mb-6 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
        <Link href="/study" className="text-brand hover:underline">
          Read with answers (study mode)
        </Link>
        <Link href="/pyq" className="text-brand hover:underline">
          Previous-year papers
        </Link>
      </p>

      <details className="mb-6">
        <summary className="cursor-pointer text-sm font-semibold text-muted hover:text-ink">Browse by topic</summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...tree.entries()].map(([subject, topics]) => (
            <div key={subject}>
              <Link href={`/library?subject=${encodeURIComponent(subject)}`} className="font-medium hover:text-brand">
                {subject} <span className="text-xs text-muted">({topics.reduce((n, t) => n + t.count, 0)})</span>
              </Link>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {topics.slice(0, 8).map((t) => (
                  <Link key={t.topic} href={`/library?subject=${encodeURIComponent(subject)}&topic=${encodeURIComponent(t.topic)}`} className="rounded-md bg-surface-2 px-2 py-0.5 text-xs text-muted hover:text-ink">
                    {t.topic} · {t.count}
                  </Link>
                ))}
                {topics.length > 8 && <span className="px-1 text-xs text-muted">+{topics.length - 8} more</span>}
              </div>
            </div>
          ))}
        </div>
      </details>

      {db.documents.length > 0 && !params.subject && (
        <div className="mb-6">
          <h2 className="mb-2 text-xl font-bold">Your PDFs</h2>
          <DocList docs={db.documents.map(({ blobPath: _blobPath, ...doc }) => doc)} />
        </div>
      )}

      <Suspense>
        <Filters facets={facets} />
      </Suspense>

      {total === 0 ? (
        <Empty title="No questions match" body="Try clearing a filter." />
      ) : (
        <>
          <p className="mb-3 text-sm text-muted">
            Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total}
          </p>
          <QuestionList items={items} startIndex={(page - 1) * PAGE_SIZE + 1} deletable />
          <Pagination page={page} pages={pages} basePath="/library" params={params} />
        </>
      )}

      <details className="mt-12 border-t border-line pt-4">
        <summary className="cursor-pointer text-sm font-semibold text-muted hover:text-ink">Advanced</summary>
        <div className="mt-4">
          <AgentToggle initial={db.settings.agentQuestions} agentCount={agentCount} />
        </div>
      </details>
    </>
  );
}

export default scoped(LibraryPage);
