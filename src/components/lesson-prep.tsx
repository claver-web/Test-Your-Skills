"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Card, button } from "./ui";

const MESSAGES = [
  "Your teacher is writing the lesson…",
  "Picking friendly examples…",
  "Double-checking every calculation…",
  "Preparing the quiz, from basic to advanced…",
  "Almost ready…",
];

/** Generates (once) and caches the lesson for a chapter, then refreshes the page. */
export function LessonPrep({ chapterId, title, emoji }: { chapterId: string; title: string; emoji: string }) {
  const router = useRouter();
  const [msg, setMsg] = useState(0);
  const [error, setError] = useState("");
  const started = useRef(false);

  async function run() {
    setError("");
    try {
      const res = await fetch("/api/learn/lesson", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: chapterId }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "Could not prepare the lesson");
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    run();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const t = setInterval(() => setMsg((m) => Math.min(MESSAGES.length - 1, m + 1)), 9000);
    return () => clearInterval(t);
  }, []);

  return (
    <Card className="py-14 text-center">
      <div className="text-6xl" aria-hidden>
        {emoji}
      </div>
      <h2 className="mt-3 text-xl font-semibold">{title}</h2>
      {error ? (
        <>
          <p role="alert" className="mx-auto mt-4 max-w-md rounded-lg bg-bad-soft px-3 py-2 text-sm text-bad">
            {error}
          </p>
          <button className={button("primary", "mt-4")} onClick={run}>
            Try again
          </button>
        </>
      ) : (
        <div aria-live="polite">
          <p className="mt-3 text-muted">{MESSAGES[msg]}</p>
          <div className="mx-auto mt-5 h-2 w-48 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full w-1/3 animate-pulse rounded-full bg-brand" />
          </div>
          <p className="mt-3 text-xs text-muted">The first time takes up to a minute. After that this lesson opens instantly.</p>
        </div>
      )}
    </Card>
  );
}
