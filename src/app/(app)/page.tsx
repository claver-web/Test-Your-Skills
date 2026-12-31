import { currentUser, scoped } from "@/lib/user";
import Link from "next/link";
import { Icon, type IconName } from "@/components/icon";
import { Logo } from "@/components/nav";
import { BubbleRow, Card, button } from "@/components/ui";
import { hasApiKey } from "@/lib/ai";
import { TodayQuestion, type Option } from "@/components/today-question";
import { getDB } from "@/lib/db";
import { nextChapter } from "@/lib/learn";
import { computeStats } from "@/lib/stats";

export const dynamic = "force-dynamic";

async function Dashboard() {
  const first = (await currentUser())?.name.split(" ")[0] ?? "";
  const db = getDB();
  const s = computeStats(db);
  const resumable = db.sessions.filter((x) => !x.finishedAt).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  const practisedDays = s.daily.filter((d) => d.attempted > 0).length;
  const chapter = nextChapter();
  const has = s.totalQuestions > 0;

  const wrong = s.wrongQuestionIds.length;
  const options: Option[] = [
    has
      ? { title: "Practise 10 questions", body: "See the answer after each one", icon: "list", tone: "blue", session: { filters: {}, count: 10, mode: "practice", pool: "all", negativeMarking: 0 } }
      : { title: "Add my first questions", body: "Upload a PDF of MCQs", icon: "upload", tone: "blue", href: "/upload" },
    { title: "Take a mock test", body: "Past papers, real exam rules", icon: "paper", tone: "orange", href: "/mock" },
    wrong
      ? { title: "Fix my mistakes", body: `Retry ${wrong} ${wrong === 1 ? "question" : "questions"} you got wrong`, icon: "warn", tone: "violet", session: { filters: {}, count: Math.min(10, wrong), mode: "practice", pool: "wrong", negativeMarking: 0, title: "Fix my mistakes" } }
      : { title: "Learn something", body: `Next lesson: ${chapter.title}`, icon: "learn", tone: "violet", href: `/learn/${chapter.track}/${chapter.id}` },
    { title: "Read the news", body: "Current affairs, with questions", icon: "news", tone: "green", href: "/current-affairs" },
  ];
  const facts: { icon: IconName; color: string; value: string; label: string }[] = [
    { icon: "practice", color: "text-good", value: String(s.testsTaken), label: "Tests" },
    { icon: "flame", color: "text-[#ff8a3d]", value: String(s.streakDays), label: "Day streak" },
    { icon: "trophy", color: "text-hi", value: s.attempted.toLocaleString("en-IN"), label: "Answered" },
  ];

  return (
    <>
      {/* eslint-disable @next/next/no-img-element */}
      <header className="relative -mx-4 -mt-6 min-h-60 overflow-hidden px-4 pt-5 sm:-mx-6 sm:px-6 md:-mt-10 md:min-h-72 md:pt-12 lg:mx-0 lg:px-0">
        <img src="/art/hero.webp" alt="" fetchPriority="high" width={744} height={493} className="pointer-events-none absolute bottom-0 right-0 -z-10 h-44 w-auto md:h-64 lg:[mask-image:linear-gradient(to_right,black_85%,transparent)]" />
        <div className="md:hidden">
          <Logo />
        </div>
        <h1 className="mt-7 max-w-[60%] text-3xl font-bold md:mt-4 md:text-5xl">{first ? `Hi, ${first}` : "Welcome"} 👋</h1>
        <p className="mt-2 max-w-[52%] text-[#d3ddf7] md:max-w-sm md:text-xl">Your dream government job is just a step away!</p>
        <span className="mt-3 block h-1 w-24 -rotate-2 rounded-full bg-hi" aria-hidden />
      </header>
      <div className="mb-6">
        <TodayQuestion question="What are we doing today?" options={options} />
      </div>

      {!hasApiKey() && (
        <div className="mb-8 rounded-2xl bg-warn-soft p-4 text-[15px]" role="status">
          <strong>AI features are off.</strong> Add <code>GEMINI_API_KEY</code> (or <code>ANTHROPIC_API_KEY</code>) to <code>.env.local</code> and restart to turn on smart PDF reading, the Guru mentor and the web PYQ agent.
        </div>
      )}

      <div className="space-y-6">
        {resumable && (
          <Link href={`/session/${resumable.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-brand-soft px-5 py-4 hover:brightness-[0.98]">
            <div className="min-w-0">
              <div className="text-sm text-muted">Unfinished {resumable.mode === "test" ? "test" : "practice"}</div>
              <div className="truncate font-display text-xl font-bold">{resumable.title}</div>
            </div>
            <span className={button("primary")}>Resume</span>
          </Link>
        )}

        <Card>
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="flex items-center gap-3 text-2xl font-bold">
              <Icon name="chart" size={28} className="text-brand" /> Your progress
            </h2>
            <Link href="/performance" className="flex items-center gap-1.5 font-semibold text-brand hover:underline">
              See my progress <Icon name="next" size={18} />
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-6">
            <div className="relative mx-auto grid h-36 w-36 place-items-center" role="img" aria-label={`${s.accuracy}% accuracy`}>
              <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" fill="none" strokeWidth="3" aria-hidden>
                <circle cx="18" cy="18" r="16" stroke="#1d4560" />
                {s.accuracy > 0 && <circle cx="18" cy="18" r="16" stroke="#38dba0" strokeLinecap="round" pathLength="100" strokeDasharray={`${s.accuracy} 100`} />}
              </svg>
              <span className="text-center">
                <span className="block text-3xl font-bold leading-none">{s.accuracy}%</span>
                <span className="text-sm text-muted">Accuracy</span>
              </span>
            </div>
            <dl className="grid min-w-64 flex-1 grid-cols-3 divide-x divide-line text-center">
              {facts.map((f) => (
                <div key={f.label} className="flex flex-col items-center px-1">
                  <Icon name={f.icon} size={30} className={f.color} />
                  <dd className="mt-1 text-2xl font-bold tabular-nums">{f.value}</dd>
                  <dt className="order-last text-sm text-muted">{f.label}</dt>
                </div>
              ))}
            </dl>
          </div>
          <div className="mt-6 border-t border-line pt-5">
            <h3 className="mb-3 font-semibold">Your last 14 days</h3>
            <BubbleRow data={s.daily} />
            <p className="mt-3 text-[15px] text-muted">{s.attempted ? `You practised on ${practisedDays} of the last 14 days.` : "Answer your first question to fill in today."}</p>
          </div>
        </Card>

        <section aria-labelledby="upload" className="relative flex flex-wrap items-center gap-x-6 gap-y-4 overflow-hidden rounded-[1.75rem] border border-[#5a3fd0] bg-[linear-gradient(120deg,#4c1fc4,#24146b_55%,#150f4a)] p-5 pl-36 sm:p-7 sm:pl-48">
          <img src="/art/rocket.webp" alt="" width={247} height={243} className="absolute bottom-0 left-0 w-32 sm:w-44" />
          <div className="min-w-48 flex-1">
            <h2 id="upload" className="text-2xl font-bold sm:text-3xl">
              Turn your papers into <span className="text-hi">practice</span>
            </h2>
            <p className="mt-1.5 text-[#d5d0ff]">Add a question paper or MCQ book as a PDF, Excel or CSV file. The questions join the shared bank, so everyone can practise them.</p>
          </div>
          <Link href="/upload" className="gold press inline-flex min-h-12 items-center gap-2 rounded-2xl px-6 text-lg font-bold hover:brightness-105">
            Start now <Icon name="next" />
          </Link>
        </section>
      </div>
    </>
  );
}

export default scoped(Dashboard, { quick: true });
