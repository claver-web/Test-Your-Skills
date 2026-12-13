import { scoped } from "@/lib/user";
import { visibleQuestions } from "@/lib/db";
import { Suspense } from "react";
import { Filters } from "@/components/filters";
import { Pagination } from "@/components/pagination";
import { StudyView } from "@/components/study-view";
import { Empty, PageHeader } from "@/components/ui";
import { queryQuestions } from "@/lib/view";

export const dynamic = "force-dynamic";
export const metadata = { title: "Study mode" };
const PAGE_SIZE = 20;

async function StudyPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const { db, total, page, pages, items, facets, params } = queryQuestions(sp, PAGE_SIZE);

  return (
    <>
      <PageHeader title="Study mode" subtitle="Read each question with its answer and explanation." />
      {!visibleQuestions(db).length ? (
        <Empty title="Nothing to study yet" body="Upload a PDF to fill your question bank first." href="/upload" cta="Upload PDF" />
      ) : (
        <>
          <Suspense>
            <Filters facets={facets} />
          </Suspense>
          {total === 0 ? (
            <Empty title="No questions match" body="Try clearing a filter." />
          ) : (
            <>
              <p className="mb-3 text-sm text-muted">{total} questions</p>
              <StudyView key={page + JSON.stringify(params)} items={items} startIndex={(page - 1) * PAGE_SIZE + 1} />
              <Pagination page={page} pages={pages} basePath="/study" params={params} />
            </>
          )}
        </>
      )}
    </>
  );
}

export default scoped(StudyPage);
