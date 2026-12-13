"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { button } from "./ui";

/** Starts a practice session on exactly these questions. */
export function StartQuiz({ ids, label, title, variant = "primary" }: { ids: string[]; label: string; title: string; variant?: "primary" | "secondary" }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function start() {
    setBusy(true);
    setError("");
    const res = await fetch("/api/sessions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ filters: {}, questionIds: ids, count: Math.min(ids.length, 200), mode: "practice", title }),
    });
    const j = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(j.error || "Could not start. Please try again.");
    router.push(`/session/${j.id}`);
  }

  return (
    <span className="inline-flex flex-col gap-2">
      <button className={button(variant, "px-6 py-2.5")} disabled={busy || !ids.length} onClick={start}>
        {busy ? "Starting…" : label}
      </button>
      {error && (
        <span role="alert" className="text-sm text-bad">
          {error}
        </span>
      )}
    </span>
  );
}
