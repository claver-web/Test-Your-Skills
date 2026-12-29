import { scoped } from "@/lib/user";
import { notFound, redirect } from "next/navigation";
import { SessionPlayer } from "@/components/session-player";
import { loadSessionView } from "@/lib/session-view";

export const dynamic = "force-dynamic";
export const metadata = { title: "Session" };

async function SessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const view = loadSessionView(id);
  if (!view) notFound();
  if (view.session.exam && !view.session.finishedAt) redirect(`/exam/${id}`);
  return <SessionPlayer key={view.session.finishedAt ?? "live"} view={view} />;
}

export default scoped(SessionPage);
