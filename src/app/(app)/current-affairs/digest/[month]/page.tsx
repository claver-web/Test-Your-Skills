import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/page-tools";
import { QuestionText } from "@/components/question-text";
import { button, fmtDate } from "@/components/ui";
import { BRAND_NAME } from "@/lib/brand";
import { newsDigest } from "@/lib/news-view";
import { scoped } from "@/lib/user";

export const dynamic = "force-dynamic";
export const metadata = { title: "Current Affairs Digest" };
const L = (i: number) => String.fromCharCode(65 + i);

/** One month of notes and questions on one page, made to be saved as a PDF. */
async function DigestPage({ params, searchParams }: { params: Promise<{ month: string }>; searchParams: Promise<{ scope?: string }> }) {
  const { month } = await params;
  const scope = (await searchParams).scope === "world" ? "world" : "india";
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) notFound();
  const { stories, questions } = newsDigest(scope, month);
  if (!stories.length) notFound();
  const name = new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });

  return (
    <div className="mx-auto max-w-4xl">
      <div className="no-print mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface p-5">
        <p className="max-w-md text-muted">Press the button, then choose “Save as PDF” as the printer.</p>
        <span className="flex gap-3">
          <Link href={`/current-affairs?scope=${scope}`} className={button("ghost")}>Back to news</Link>
          <PrintButton className={button("primary")}>Save as PDF</PrintButton>
        </span>
      </div>
      <h1 className="text-4xl font-bold">{name} Current Affairs</h1>
      <p className="mt-1 text-lg text-muted">
        {BRAND_NAME} • {scope === "india" ? "India" : "World"} • {stories.length} {stories.length === 1 ? "story" : "stories"} • {questions.length} MCQs
      </p>
      {stories.map((n) => (
        <article key={n.id} className="mt-7 border-t border-line pt-5">
          <p className="text-sm font-semibold text-brand">
            {n.category} • {fmtDate(n.date)}
          </p>
          <h2 className="mt-1 text-2xl font-bold">{n.title}</h2>
          <p className="mt-2 text-lg">{n.summary}</p>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            {n.points.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        </article>
      ))}
      {questions.length > 0 && (
        <>
          <h2 className="mt-12 border-t-2 border-line pt-6 text-3xl font-bold">Questions</h2>
          <ol className="mt-4 list-decimal space-y-5 pl-7">
            {questions.map((q) => (
              <li key={q.id}>
                <p className="whitespace-pre-line font-semibold">
                  <QuestionText text={q.text} />
                </p>
                <p className="mt-1">{q.options.map((o, i) => `(${L(i)}) ${o}`).join("   ")}</p>
              </li>
            ))}
          </ol>
          <h2 className="mt-10 text-2xl font-bold">Answers</h2>
          <p className="mt-2 leading-8">{questions.map((q, i) => `${i + 1}. ${L(q.answerIndex)}`).join("    ")}</p>
        </>
      )}
      <p className="mt-10 text-sm text-muted">The notes and questions were written by AI from news reports. Check important facts before you rely on them.</p>
    </div>
  );
}

export default scoped(DigestPage);
