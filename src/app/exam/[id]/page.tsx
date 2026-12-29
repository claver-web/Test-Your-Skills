import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ExamRoom } from "@/components/exam-room";
import { loadSessionView } from "@/lib/session-view";
import { scoped } from "@/lib/user";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Mock test" };

/** Outside the (app) layout on purpose: an exam has no menu and no Guru. */
export default scoped(async function ExamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const view = loadSessionView(id);
  if (!view) notFound();
  if (!view.session.exam || view.session.finishedAt) redirect(`/session/${id}`);
  return <ExamRoom view={view} />;
});
