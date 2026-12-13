"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { readNdjson } from "@/lib/ndjson";
import { button } from "./ui";

/** One button that asks the agent for the latest news of the chosen side (India or World). */
export function NewsFetcher({ scope }: { scope: "india" | "world" }) {
  const router = useRouter();
  const [busy, setBusy] = useState<"today" | "week" | null>(null);
  const [status, setStatus] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  async function run(period: "today" | "week") {
    setBusy(period);
    setError("");
    setResult("");
    setStatus("Starting…");
    try {
      const res = await fetch("/api/news/fetch", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ scope, period }) });
      if (!res.ok && !res.headers.get("content-type")?.includes("ndjson")) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || "Could not fetch the news.");
      }
      let failed = "";
      await readNdjson(res, (e) => {
        if (e.type === "status") setStatus(e.message);
        else if (e.type === "error") failed = e.message;
        else if (e.type === "done") {
          if (e.fresh) setResult("You already have the latest news. Try again in a little while.");
          else if (!e.stories) setResult(e.skipped ? "These stories were already saved." : "No new stories were found.");
          else setResult(`Added ${e.stories} ${e.stories === 1 ? "story" : "stories"} and ${e.questions} questions.${e.skipped ? ` ${e.skipped} were already saved.` : ""}`);
        }
      });
      if (failed) throw new Error(failed);
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
      setStatus("");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <button className={button("primary", "px-6 py-2.5")} disabled={!!busy} onClick={() => run("today")}>
          {busy === "today" ? "Getting the news…" : "Get today’s news"}
        </button>
        <button className="text-sm font-semibold text-brand hover:underline disabled:opacity-50" disabled={!!busy} onClick={() => run("week")}>
          {busy === "week" ? "Getting the week…" : "Get this week’s news"}
        </button>
      </div>
      {busy && (
        <p className="mt-3 text-sm text-muted" role="status" aria-live="polite">
          {status} This takes about a minute.
        </p>
      )}
      {result && (
        <p className="mt-3 text-sm font-semibold text-good" role="status">
          {result}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 rounded-lg bg-bad-soft px-3 py-2 text-sm text-bad">
          {error}
        </p>
      )}
    </div>
  );
}
