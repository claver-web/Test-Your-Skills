import type { Metadata } from "next";
import { AnswerRoom } from "@/components/answer-room";
import { scoped } from "@/lib/user";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Written practice" };

export default scoped(async function AnswerPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { exam = "", stage = "", set = "" } = await searchParams;
  return <AnswerRoom exam={exam} stage={stage} set={set} />;
});
