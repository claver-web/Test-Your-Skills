"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { button } from "./ui";

const BATCH = 400;

/** Sends a file of MCQs to the question bank in small parts, so a large file is not refused. */
export function McqImport() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);

  async function send(file: File) {
    setBusy(true);
    let added = 0;
    try {
      const all: unknown = JSON.parse(await file.text());
      if (!Array.isArray(all) || !all.length) throw new Error("This file has no questions in it.");
      for (let i = 0; i < all.length; i += BATCH) {
        setMsg({ text: `Saving questions ${(i + 1).toLocaleString("en-IN")} to ${Math.min(all.length, i + BATCH).toLocaleString("en-IN")} of ${all.length.toLocaleString("en-IN")}…`, ok: true });
        const r = await fetch("/api/admin/mcqs", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ questions: all.slice(i, i + BATCH) }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || "Saving stopped.");
        added += j.added;
      }
      setMsg({ text: `Done. ${added.toLocaleString("en-IN")} new questions saved, ${(all.length - added).toLocaleString("en-IN")} were already there. Every user can practise them now.`, ok: true });
    } catch (e) {
      const why = e instanceof SyntaxError ? "This is not a question file (.json)." : (e as Error).message;
      setMsg({ text: `${why} ${added ? `${added.toLocaleString("en-IN")} questions were saved. ` : ""}You can choose the same file again: nothing is saved twice.`, ok: false });
    }
    setBusy(false);
    router.refresh();
  }

  return (
    <div>
      <label className={`${button("primary", "cursor-pointer px-5 py-2.5")} ${busy ? "pointer-events-none opacity-50" : ""}`}>
        {busy ? "Saving…" : "Choose question file"}
        <input
          type="file"
          accept=".json,application/json"
          className="sr-only"
          disabled={busy}
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (f) void send(f);
          }}
        />
      </label>
      {msg && (
        <p role="status" className={`mt-4 rounded-lg px-4 py-3 text-sm ${msg.ok ? "bg-good-soft text-good" : "bg-bad-soft text-bad"}`}>
          {msg.text}
        </p>
      )}
    </div>
  );
}
