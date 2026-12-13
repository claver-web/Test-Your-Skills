"use client";

import { useEffect, useState } from "react";
import { QuizRunner, type LQ } from "./quiz-runner";
import { Card } from "./ui";

/** Mixed test built from the quizzes of chapters the student has already studied. */
export function RevisionTest({ track, title, backHref }: { track: string; title: string; backHref: string }) {
  const [qs, setQs] = useState<LQ[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch(`/api/learn/pool?track=${track}`)
      .then((r) => r.json())
      .then((j) => (j.error ? setError(j.error) : setQs(j.items)))
      .catch(() => setError("Could not load the test"));
  }, [track]);
  if (error) return <Card className="text-bad">{error}</Card>;
  if (!qs) return <Card className="text-muted">Building your test…</Card>;
  if (!qs.length) return <Card>Study at least one chapter first, then come back for a mixed test.</Card>;
  return <QuizRunner questions={qs} kind="revision" backHref={backHref} title={title} />;
}
