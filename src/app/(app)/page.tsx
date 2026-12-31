import { currentUser, scoped } from "@/lib/user";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { Banner, Features, Hero, StatStrip, heroButton, type Feature, type Figure } from "@/components/site-sections";
import { StartSession } from "@/components/start-session";
import { BubbleRow, Card, button, cx } from "@/components/ui";
import { hasApiKey } from "@/lib/ai";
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
  const practise = { filters: {}, count: 10, mode: "practice", pool: "all", negativeMarking: 0 };
  const features: Feature[] = [
    has
      ? { title: "Smart Practice", body: "10 questions, with the answer after each one", action: "Start Now", icon: "target", mark: "target", tone: "blue", session: practise }
      : { title: "Add Questions", body: "Upload a PDF of MCQs to begin", action: "Upload", icon: "upload", mark: "paper", tone: "blue", href: "/upload" },
    { title: "Mock Tests", body: "Past papers under real exam rules", action: "Start Test", icon: "tests", mark: "clock", tone: "violet", href: "/mock" },
    { title: "Current Affairs", body: "Latest news, notes and MCQs", action: "Read News", icon: "news", mark: "globe", tone: "green", href: "/current-affairs" },
    { title: "Learn", body: `Next lesson: ${chapter.title}`, action: "Continue", icon: "learn", mark: "trend", tone: "orange", href: `/learn/${chapter.track}/${chapter.id}` },
    wrong
      ? { title: "Fix My Mistakes", body: `Retry ${wrong} ${wrong === 1 ? "question" : "questions"} you got wrong`, action: "Start Revision", icon: "star", mark: "history", tone: "pink", session: { ...practise, count: Math.min(10, wrong), pool: "wrong", title: "Fix my mistakes" } }
      : { title: "Fix My Mistakes", body: "Questions you get wrong will wait for you here", action: "Practise", icon: "star", mark: "history", tone: "pink", href: "/practice" },
  ];
  const figures: Figure[] = [
    { icon: "target", color: "text-[#3b82ff]", value: `${s.accuracy}%`, label: "Accuracy" },
    { icon: "trophy", color: "text-hi", value: s.testsTaken, label: s.testsTaken === 1 ? "Test Taken" : "Tests Taken" },
    { icon: "questions", color: "text-[#3b82ff]", value: s.attempted.toLocaleString("en-IN"), label: "Questions Answered" },
    { icon: "flame", color: "text-[#ff8a3d]", value: `${s.streakDays} ${s.streakDays === 1 ? "Day" : "Days"}`, label: "Streak" },
  ];

  return (
    <div className="full-bleed">
      <Hero badge={first ? `Welcome back, ${first}` : "Welcome back"} text="Your dream government job is just a step away. Pick up where you left off.">
        {has ? (
          <StartSession session={practise} className={heroButton.primary}>
            <Icon name="rocket" /> Start Practising <Icon name="next" />
          </StartSession>
        ) : (
          <Link href="/upload" className={heroButton.primary}>
            <Icon name="upload" /> Add Questions <Icon name="next" />
          </Link>
        )}
        <Link href="/mock" className={heroButton.outline}>
          <Icon name="clock" /> Take a Mock Test
        </Link>
      </Hero>
      <StatStrip label="Your figures" figures={figures} />
      <Features title={["What Are We Doing", "Today?"]} sub="Choose one to continue your preparation" items={features} />

      <div className="wrap pt-10">
      {!hasApiKey() && (
        <div className="mb-8 rounded-2xl bg-warn-soft p-4 text-[15px]" role="status">
          <strong>AI features are off.</strong> Add <code>GEMINI_API_KEY</code> (or <code>ANTHROPIC_API_KEY</code>) to <code>.env.local</code> and restart to turn on smart PDF reading, the Guru mentor and the web PYQ agent.
        </div>
      )}

      <div className={cx("grid gap-5", resumable && "lg:grid-cols-[1fr_1.7fr]")}>
        {resumable && (
          <Link href={`/session/${resumable.id}`} className="group flex flex-col items-start justify-between gap-4 rounded-2xl bg-surface p-5 transition hover:brightness-125 sm:p-6">
            <span className="flex items-center gap-4">
              <span className="badge-blue grid size-13 shrink-0 place-items-center rounded-2xl">
                <Icon name="clock" size={28} />
              </span>
              <span>
                <span className="block text-muted">Unfinished {resumable.mode === "test" ? "test" : "practice"}</span>
                <span className="block text-xl font-bold leading-snug">{resumable.title}</span>
              </span>
            </span>
            <span className={button("primary")}>
              Resume <Icon name="next" size={18} />
            </span>
          </Link>
        )}

        <Card>
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="flex items-center gap-3 text-2xl font-bold">
              <Icon name="chart" size={28} className="text-brand" /> Your last 14 days
            </h2>
            <Link href="/performance" className="flex items-center gap-1.5 font-semibold text-brand hover:underline">
              View Analytics <Icon name="next" size={18} />
            </Link>
          </div>
          <BubbleRow data={s.daily} />
          <p className="mt-3 text-muted">{s.attempted ? `You practised on ${practisedDays} of the last 14 days.` : "Answer your first question to fill in today."}</p>
        </Card>
      </div>
      </div>
      <Banner title="Turn your papers into practice" text="Add a question paper as a PDF, Excel or CSV file and practise it with everyone." href="/upload" action="Add a Paper" />
    </div>
  );
}

export default scoped(Dashboard, { quick: true });
