"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Card, cx } from "./ui";

/** Switch between "only my PDF questions" and "also show agent questions (AI-generated or from the web)". */
export function AgentToggle({ initial, agentCount }: { initial: boolean; agentCount: number }) {
  const router = useRouter();
  const [on, setOn] = useState(initial);
  const [busy, setBusy] = useState(false);

  async function flip() {
    const next = !on;
    setBusy(true);
    setOn(next);
    try {
      const res = await fetch("/api/settings", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ agentQuestions: next }) });
      if (!res.ok) throw new Error();
      router.refresh();
    } catch {
      setOn(!next);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0 text-sm">
        <div className="font-medium">Agent questions: {on ? "shown to students" : "hidden"}</div>
        <p className="mt-0.5 text-muted">
          {on
            ? "Students see your PDF questions plus questions the agent generated from your PDFs or found on the web."
            : "Students only see MCQs taken from the PDFs you uploaded."}{" "}
          {agentCount > 0 ? `${agentCount} agent question${agentCount === 1 ? "" : "s"} saved.` : "No agent questions saved yet."}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label="Show agent questions to students"
        disabled={busy}
        onClick={flip}
        className={cx("relative h-7 w-12 shrink-0 rounded-full border border-line transition-colors", on ? "bg-brand" : "bg-surface-2")}
      >
        <span className={cx("absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all", on ? "left-[22px]" : "left-0.5")} />
      </button>
    </Card>
  );
}
