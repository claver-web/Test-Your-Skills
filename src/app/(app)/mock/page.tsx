import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { MockBrowser } from "@/components/mock-browser";
import { MockSetup } from "@/components/mock-setup";
import { Hero, SectionTitle, heroButton } from "@/components/site-sections";
import { button, fmtDate } from "@/components/ui";
import { hasApiKey } from "@/lib/ai";
import { getDB } from "@/lib/db";
import { mockExams } from "@/lib/mock";
import { computeStats } from "@/lib/stats";
import { scoped } from "@/lib/user";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Mock Tests" };

export default scoped(function MockPage() {
  const db = getDB();
  const open = db.sessions.filter((s) => s.exam && !s.finishedAt).at(-1);
  const past = computeStats(db).recentSessions.filter((s) => s.exam && s.finished);
  const exams = mockExams();
  return (
    <div className="full-bleed">
      <Hero
        art="mock"
        badge={`Real exam patterns for ${exams.length} exams`}
        title={["Exam-Like Mock Tests.", "Know Where You Stand."]}
        text="Sit papers with the same sections, marks and time as the real exam. See your marks by section as soon as you finish."
        points={["Real Exam Pattern", "Negative Marking", "Marks by Section", "Speed and Accuracy"]}
      >
        <a href="#tests" className={heroButton.primary}>
          Choose a Test <Icon name="next" />
        </a>
        <a href="#route" className={heroButton.outline}>
          See Every Exam Stage
        </a>
      </Hero>
      <div id="tests" className="wrap scroll-mt-24 pb-16">
      {open && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-warn-soft px-5 py-4">
          <p>
            <strong>{open.title}</strong> is still running, and so is its clock.
          </p>
          <Link href={`/exam/${open.id}`} className={button("primary")}>
            Return to test
          </Link>
        </div>
      )}
      <MockBrowser exams={exams} />
      <section id="route" aria-labelledby="route-title" className="scroll-mt-20 pt-14">
        <SectionTitle id="route-title" title={["Your Route to", "Selection"]} sub="Every stage of your exam, with writing and interview practice" />
        <MockSetup exams={exams} ai={hasApiKey()} />
      </section>
      <p className="mt-3 text-sm text-muted">Patterns follow the 2025-26 exams. Boards change them, so always check the latest official notice.</p>
      <section className="mt-12">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h2 className="text-2xl font-bold">Your marks</h2>
          <Link href="/performance" className="font-semibold text-brand hover:underline">
            See my progress
          </Link>
        </div>
        {past.length === 0 ? (
          <p className="text-muted">Finish a mock test and your marks appear here.</p>
        ) : (
          <ul className="divide-y-2 divide-line/60">
            {past.map((s) => (
              <li key={s.id}>
                <Link href={`/session/${s.id}`} className="flex items-center justify-between gap-3 py-3 hover:text-brand">
                  <span>
                    <span className="block font-semibold">{s.title}</span>
                    <span className="text-sm text-muted">{fmtDate(s.at)}</span>
                  </span>
                  <span className="font-display text-xl font-bold tabular-nums">
                    {s.score} of {s.total}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      </div>
    </div>
  );
});
