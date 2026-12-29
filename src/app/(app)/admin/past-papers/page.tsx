import Link from "next/link";
import { notFound } from "next/navigation";
import { PastPapersReview } from "@/components/past-papers-review";
import { PageHeader, button, fmtDate } from "@/components/ui";
import { isAdmin } from "@/lib/accounts";
import { countToCheck, listPapers, toCheck } from "@/lib/past-papers";
import { readQueue, type PendingQuestion } from "@/lib/pyq-queue";
import { scoped } from "@/lib/user";

export const dynamic = "force-dynamic";
export const metadata = { title: "Past questions to check" };

export default scoped(function PastPapersPage(_: unknown, user) {
  if (!isAdmin(user)) notFound();
  const { pending, runs } = readQueue();
  const papers = listPapers("official");
  const uploads = listPapers("upload");
  const waiting = countToCheck();
  const rows = toCheck().map((r): PendingQuestion => ({
    id: `row:${r.id}`,
    foundAt: "",
    q: { text: r.question, options: [r.option_a, r.option_b, r.option_c, r.option_d], answerIndex: "ABCD".indexOf(r.answer), explanation: r.explanation, subject: r.subject, topic: r.topic, difficulty: r.difficulty as PendingQuestion["q"]["difficulty"], exam: r.board, year: r.year, source: "web", docId: null, sourceName: `${r.exam}${r.session ? ` (${r.session})` : ""}, ${r.paper}, question ${r.number}. ${r.answer_from === "official" ? `Official answer. The AI got ${r.ai_answer || "no answer"}, so check the question was copied correctly` : "Answer by AI"}`, sourceUrl: r.paper_url, answerFromSource: false },
  }));
  return (
    <>
      <PageHeader
        title="Past questions to check"
        subtitle="Compare each question and answer with its source, then approve it for Mock test."
        actions={
          <Link href="/admin" className={button("secondary")}>
            Sample papers
          </Link>
        }
      />
      <PastPapersReview items={[...pending, ...rows]} />
      {waiting > rows.length && <p className="mt-3 text-muted">{waiting - rows.length} more are waiting and appear as you work through these.</p>}
      <section className="mt-12">
        <h2 className="text-2xl font-bold">Official papers saved</h2>
        {papers.length === 0 ? (
          <p className="mt-2 text-muted">None yet. A few are added each night.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[42rem] border-collapse text-left">
              <thead className="border-b-2 border-line text-sm text-muted">
                <tr>
                  {["Exam", "Paper", "Exam date", "Questions", "In Mock test", "To check", "Answers"].map((h) => (
                    <th key={h} className="py-2 pr-4 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {papers.map((p) => (
                  <tr key={p.id} className="border-b border-line/70">
                    <th scope="row" className="py-2.5 pr-4 font-semibold">
                      {p.exam} {p.year} {p.session && `(${p.session})`}
                    </th>
                    <td className="pr-4">
                      <a href={p.paper_url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand underline">
                        {p.paper}
                      </a>
                    </td>
                    <td className="pr-4">{p.exam_date || "Not given"}</td>
                    <td className="pr-4">{p.questions}</td>
                    <td className="pr-4">{p.ready}</td>
                    <td className="pr-4">{p.waiting}</td>
                    <td>{p.official ? "Official key" : "By AI"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-muted">
          Your own uploads are sorted into the tables too: {uploads.reduce((n, p) => n + p.questions, 0).toLocaleString("en-IN")} questions from {uploads.length} papers.
        </p>
      </section>
      <section className="mt-12">
        <h2 className="mb-3 text-2xl font-bold">Recent searches</h2>
        {runs.length === 0 ? (
          <p className="text-muted">No searches yet. The first one runs tonight at 2 am.</p>
        ) : (
          <ul className="divide-y-2 divide-line/60">
            {runs.slice(0, 12).map((r) => (
              <li key={r.at + r.exam} className="flex flex-wrap justify-between gap-x-4 py-2.5">
                <span>
                  <span className="font-semibold">{r.target}</span> <span className="text-sm text-muted">{fmtDate(r.at)}</span>
                </span>
                <span className={r.error ? "text-bad" : "text-muted"}>{r.error ? `Failed: ${r.error}` : `${r.added} new, ${r.dropped} left out`}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
});
