import { scoped } from "@/lib/user";
import Link from "next/link";
import { Bubble } from "@/components/bubble";
import { BubbleRow, button } from "@/components/ui";
import { hasApiKey } from "@/lib/ai";
import { TodayQuestion, type Option } from "@/components/today-question";
import { getDB } from "@/lib/db";
import { nextChapter } from "@/lib/learn";
import { computeStats } from "@/lib/stats";

export const dynamic = "force-dynamic";

function Dashboard() {
  const db = getDB();
  const s = computeStats(db);
  const resumable = db.sessions.filter((x) => !x.finishedAt).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  const practisedDays = s.daily.filter((d) => d.attempted > 0).length;
  const chapter = nextChapter();
  const has = s.totalQuestions > 0;

  const options: Option[] = [
    has
      ? { title: "Practise 10 questions", body: "See the answer after each one.", session: { filters: {}, count: 10, mode: "practice", pool: "all", negativeMarking: 0 } }
      : { title: "Add my first questions", body: "Upload a PDF of MCQs to practise from.", href: "/upload" },
    { title: "Take a mock test", body: "Past-year questions, timed and marked like the real exam.", href: "/mock" },
    { title: "Learn something", body: `Next lesson: ${chapter.title}`, href: `/learn/${chapter.track}/${chapter.id}` },
    { title: "Read the news", body: "Current affairs, with questions to match.", href: "/current-affairs" },
  ];

  return (
    <>
      <div className="mb-10">
        <TodayQuestion question="What are we doing today?" options={options} />
      </div>

      {!hasApiKey() && (
        <div className="mb-8 rounded-2xl bg-warn-soft p-4 text-[15px]" role="status">
          <strong>AI features are off.</strong> Add <code>GEMINI_API_KEY</code> (or <code>ANTHROPIC_API_KEY</code>) to <code>.env.local</code> and restart to turn on smart PDF reading, the Guru mentor and the web PYQ agent.
        </div>
      )}

      <div className="space-y-12">
        {resumable && (
          <Link href={`/session/${resumable.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-brand-soft px-5 py-4 hover:brightness-[0.98]">
            <div className="min-w-0">
              <div className="text-sm text-muted">Unfinished {resumable.mode === "test" ? "test" : "practice"}</div>
              <div className="truncate font-display text-xl font-bold">{resumable.title}</div>
            </div>
            <span className={button("primary")}>Resume</span>
          </Link>
        )}

        <section aria-labelledby="upload" className="rounded-2xl bg-surface p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
            <div className="max-w-xl">
              <h2 id="upload" className="text-3xl font-extrabold">
                Turn your papers into practice
              </h2>
              <p className="mt-2 text-muted">Have a question paper, mock test or MCQ book? Upload it as a PDF, Excel or CSV file and practise from it here.</p>
            </div>
            <Link href="/upload" className={button("primary", "px-6 py-2.5 text-base")}>
              Upload a file
            </Link>
          </div>
          <ol className="mt-7 grid gap-6 border-t-2 border-line/60 pt-6 md:grid-cols-3">
            {[
              ["It finds the questions", "Each question is saved with its options, answer and explanation."],
              ["It sorts them for you", "Questions are grouped by subject, topic, exam and year."],
              ["You start practising", "Use them in practice sets, timed tests and mock exams."],
            ].map(([title, body], i) => (
              <li key={title} className="flex gap-4">
                <Bubble letter={String(i + 1)} size="2.5rem" />
                <div>
                  <h3 className="text-lg font-bold">{title}</h3>
                  <p className="text-muted">{body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm text-muted">Uploaded questions join the shared question bank, so other students can practise them too.</p>
        </section>

        <section aria-labelledby="days">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 id="days" className="text-2xl font-bold">
              {s.streakDays > 0 ? `${s.streakDays}-day streak` : "Your last 14 days"}
            </h2>
            <Link href="/performance" className="font-semibold text-brand hover:underline">
              See my progress
            </Link>
          </div>
          <BubbleRow data={s.daily} />
          <p className="mt-4 text-muted">
            {s.attempted ? `You have answered ${s.attempted} ${s.attempted === 1 ? "question" : "questions"} with ${s.accuracy}% right, and practised on ${practisedDays} of the last 14 days.` : "Every day you practise wakes up a bubble."}
          </p>
        </section>
      </div>
    </>
  );
}

export default scoped(Dashboard);
