import { scoped } from "@/lib/user";
import { notFound, redirect } from "next/navigation";
import { practiceShell } from "@/components/practice-shell";
import { SessionPlayer } from "@/components/session-player";
import { loadSessionView } from "@/lib/session-view";

export const dynamic = "force-dynamic";
export const metadata = { title: "Session" };

async function SessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const view = loadSessionView(id);
  if (!view) notFound();
  if (view.session.exam && !view.session.finishedAt) redirect(`/exam/${id}`);
  const player = <SessionPlayer key={view.session.finishedAt ?? "live"} view={view} />;
  if (view.session.finishedAt || view.session.mode === "test" || !view.questions.length) return player;
  const { subject, topic } = view.questions[0];
  return practiceShell({ current: { subject, topic }, mistakes: view.session.title === "Fix my mistakes", children: player });
}

export default scoped(SessionPage);
