"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { readNdjson } from "@/lib/ndjson";
import { Icon } from "./icon";
import { useSeconds } from "./loading-line";
import { button } from "./ui";

/** Shown while the AI works, which takes about a minute. `step` is what the server says it is doing right now. */
function Fetching({ period, step }: { period: "today" | "week"; step: string }) {
  const s = useSeconds();
  return (
    <div className="max-w-xl rounded-2xl bg-brand-soft p-5">
      <div className="flex items-center gap-4">
        <span className="bob text-hi">
          <Icon name="news" size={36} />
        </span>
        <div>
          <p className="text-lg font-bold">AI is fetching {period === "today" ? "today’s" : "this week’s"} news</p>
          <p className="text-sm text-muted">{s < 90 ? "Please wait. This usually takes about a minute." : "Taking longer than usual. Please wait a little more."}</p>
        </div>
      </div>
      <div className="sweep mt-4" aria-hidden />
      <div className="mt-3 flex justify-between gap-4 text-sm">
        <span role="status">{step}</span>
        <span className="tabular-nums text-muted" aria-hidden>
          {Math.floor(s / 60)}:{String(s % 60).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}

/** One button that asks the agent for the news of the chosen side (India or World) and period. */
export function NewsFetcher({ scope, period }: { scope: "india" | "world"; period: "today" | "week" }) {
  const router = useRouter();
  const [busy, setBusy] = useState<"today" | "week" | null>(null);
  const [status, setStatus] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  async function run() {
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
      {busy ? (
        <Fetching period={busy} step={status} />
      ) : (
        <button className={button("primary", "px-6 py-2.5")} onClick={run}>
          {period === "today" ? "Get today’s news" : "Get this week’s news"}
        </button>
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
