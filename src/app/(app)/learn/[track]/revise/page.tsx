import { scoped } from "@/lib/user";
import { notFound } from "next/navigation";
import { RevisionTest } from "@/components/revision-test";
import { PageHeader } from "@/components/ui";
import { getTrack } from "@/lib/curriculum";

export const dynamic = "force-dynamic";

async function RevisePage({ params }: { params: Promise<{ track: string }> }) {
  const { track } = await params;
  const t = getTrack(track);
  if (!t) notFound();
  return (
    <>
      <PageHeader title={`🧪 ${t.title} revision test`} subtitle="Mixed questions from the chapters you have studied. Your scores update each chapter's mastery." />
      <RevisionTest track={track} title={`${t.title} revision`} backHref={`/learn/${track}`} />
    </>
  );
}

export default scoped(RevisePage);
