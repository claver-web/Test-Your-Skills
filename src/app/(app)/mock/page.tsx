import type { Metadata } from "next";
import Link from "next/link";
import { MockSetup } from "@/components/mock-setup";
import { PageHeader, button, fmtDate } from "@/components/ui";
import { hasApiKey } from "@/lib/ai";
import { isAdmin } from "@/lib/accounts";
import { getDB } from "@/lib/db";
import { countToCheck } from "@/lib/past-papers";
import { readQueue } from "@/lib/pyq-queue";
import { mockExams } from "@/lib/mock";
import { computeStats } from "@/lib/stats";
import { scoped } from "@/lib/user";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Mock test" };

export default scoped(function MockPage(_: unknown, user) {
  const db = getDB();
  const waiting = isAdmin(user) ? readQueue().pending.length + countToCheck() : 0;
  const open = db.sessions.filter((s) => s.exam && !s.finishedAt).at(-1);
  const past = computeStats(db).recentSessions.filter((s) => s.exam && s.finished);
  return (
    <>
      <PageHeader title="Mock test" subtitle="Choose your exam and follow its real stages, from the first test to the last." />
      {waiting > 0 && (
        <p className="mb-6 rounded-2xl bg-brand-soft px-5 py-4">
          {waiting} past {waiting === 1 ? "question is" : "questions are"} waiting for you to check.{" "}
          <Link href="/admin/past-papers" className="font-semibold text-brand underline">
            Check them
          </Link>
        </p>
      )}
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
      <MockSetup exams={mockExams()} ai={hasApiKey()} />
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
    </>
  );
});
