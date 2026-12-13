"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { button } from "./ui";

/** Starts a practice session from the student's own uploaded questions that match a chapter. */
export function PracticeTopicButton({ subject, keyword, label = "Practise from my PDFs" }: { subject: string; keyword: string; label?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  return (
    <span className="inline-flex flex-col gap-1">
      <button
        className={button("secondary")}
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setMsg("");
          const res = await fetch("/api/sessions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ filters: { subject, q: keyword }, count: 10, mode: "practice", title: `${keyword[0].toUpperCase()}${keyword.slice(1)} practice` }) });
          const j = await res.json().catch(() => ({}));
          setBusy(false);
          if (res.ok) router.push(`/session/${j.id}`);
          else setMsg("No matching questions in your uploaded PDFs yet. Upload a PDF on this topic to practise it here.");
        }}
      >
        {busy ? "Finding…" : `📝 ${label}`}
      </button>
      {msg && (
        <span role="status" className="max-w-xs text-xs text-muted">
          {msg}
        </span>
      )}
    </span>
  );
}
