import { scoped } from "@/lib/user";
import { PracticeSetup } from "@/components/practice-setup";
import { practiceShell } from "@/components/practice-shell";
import { Empty } from "@/components/ui";
import { getDB, practiceFacets, visibleQuestions } from "@/lib/db";
import { computeStats } from "@/lib/stats";

export const dynamic = "force-dynamic";
export const metadata = { title: "Practice" };

async function PracticePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const db = getDB();
  const stats = computeStats(db);
  const flat = (k: string) => (Array.isArray(sp[k]) ? (sp[k] as string[])[0] : (sp[k] as string | undefined));
  const initial = Object.fromEntries(["exam", "subject", "topic", "difficulty", "year", "docId", "bookmarked"].map((k) => [k, flat(k)]));

  return practiceShell({
    exam: initial.exam,
    children:
      visibleQuestions(db).length === 0 ? (
        <Empty title="No questions yet" body="Upload a PDF or spreadsheet to add the first MCQs to the shared question bank." href="/upload" cta="Upload PDF" />
      ) : (
        <PracticeSetup key={JSON.stringify(initial)} facets={practiceFacets(db)} initial={initial} wrongCount={0} weakTopics={stats.weakTopics.length} />
      ),
  });
}

export default scoped(PracticePage);
