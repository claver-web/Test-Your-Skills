"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useState, type ReactNode } from "react";
import { readNdjson } from "@/lib/ndjson";
import { Icon, type IconName } from "./icon";
import { useSeconds } from "./loading-line";
import { button, cx } from "./ui";

type Job = "today" | "week" | "mcqs";
const many = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;

const post = async (url: string, body: unknown) => {
  const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error || "Something went wrong. Please try again.");
  return j;
};

/** Shown while the AI works. `step` is what it is doing right now. */
function Working({ job, step }: { job: Job; step: string }) {
  const s = useSeconds();
  return (
    <div className="rounded-3xl border border-line bg-brand-soft p-5">
      <div className="flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/newspaper.webp" alt="" width={64} height={63} className="bob" />
        <div>
          <p className="text-lg font-bold">{job === "mcqs" ? "AI is writing new questions" : `AI is fetching ${job === "today" ? "today’s" : "this week’s"} news`}</p>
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

interface NewsApi {
  busy: boolean;
  canTest: boolean;
  fetchNews: () => void;
  createMcqs: () => void;
  takeTest: () => void;
}
const Ctx = createContext<NewsApi | null>(null);

interface NewsDeskProps {
  scope: "india" | "world";
  period: "today" | "week";
  hasAi: boolean;
  storyIds: string[];
  testIds: string[];
  children: ReactNode;
}

/** Runs the jobs on the Current Affairs page and says how they are going, above the page's own content. */
export function NewsDesk({ scope, period, hasAi, storyIds, testIds, children }: NewsDeskProps) {
  const router = useRouter();
  const [job, setJob] = useState<Job | null>(null);
  const [step, setStep] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [made, setMade] = useState<string[]>([]);
  const [starting, setStarting] = useState(false);

  async function run(which: Job, firstStep: string, work: () => Promise<string>) {
    setJob(which);
    setStep(firstStep);
    setResult("");
    setError("");
    setMade([]);
    try {
      setResult(await work());
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setJob(null);
    }
  }

  const fetchNews = () =>
    void run(period, "Starting…", async () => {
      const res = await fetch("/api/news/fetch", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ scope, period }) });
      if (!res.ok && !res.headers.get("content-type")?.includes("ndjson")) throw new Error((await res.json().catch(() => ({}))).error || "Could not fetch the news.");
      let failed = "";
      let said = "";
      await readNdjson(res, (e) => {
        if (e.type === "status") setStep(e.message);
        else if (e.type === "error") failed = e.message;
        else if (e.type === "done") said = e.fresh ? "You already have the latest news. Try again in a little while." : e.stories ? `Added ${many(e.stories, "story", "stories")} and ${many(e.questions, "question")}.` : "No new stories were found.";
      });
      if (failed) throw new Error(failed);
      return said;
    });

  const createMcqs = () => {
    if (!storyIds.length) return setError("Fetch the news first, then create questions from it.");
    void run("mcqs", `Reading ${many(storyIds.length, "story", "stories")}…`, async () => {
      const { ids } = await post("/api/news/mcqs", { ids: storyIds });
      setMade(ids);
      return `${many(ids.length, "new question")} ready.`;
    });
  };

  async function start(ids: string[], mode: "test" | "practice", title: string) {
    const count = Math.min(10, ids.length);
    setStarting(true);
    setError("");
    try {
      const { id } = await post("/api/sessions", { filters: {}, questionIds: ids, count, mode, title, ...(mode === "test" ? { durationMin: count } : {}) });
      router.push(`/session/${id}`);
    } catch (e) {
      setError((e as Error).message);
      setStarting(false);
    }
  }

  const needsKey = () => setError("The AI is not set up on this server yet.");
  return (
    <Ctx.Provider value={{ busy: !!job || starting, canTest: testIds.length > 0, fetchNews: hasAi ? fetchNews : needsKey, createMcqs: hasAi ? createMcqs : needsKey, takeTest: () => void start(testIds, "test", "Current Affairs Test") }}>
      <div className="space-y-5">
        {job && <Working job={job} step={step} />}
        {result && (
          <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-good-soft px-5 py-4 font-semibold text-good">
            {result}
            {made.length > 0 && (
              <button className={button("primary")} disabled={starting} onClick={() => void start(made, "practice", "New current affairs questions")}>
                Practise them now
              </button>
            )}
          </div>
        )}
        {error && (
          <p role="alert" className="rounded-2xl bg-bad-soft px-5 py-4 text-bad">
            {error}
          </p>
        )}
        {children}
      </div>
    </Ctx.Provider>
  );
}

const JOBS = { fetch: "fetchNews", mcqs: "createMcqs", test: "takeTest" } as const;
export const TILE = "press flex min-h-32 flex-col items-center justify-center gap-2 rounded-[1.25rem] border border-white/15 px-1 py-4 text-center text-[13px] font-semibold leading-tight hover:brightness-110 disabled:opacity-50 sm:text-base";

export function TileFace({ icon, children }: { icon: IconName; children: ReactNode }) {
  return (
    <>
      <span className="grid size-12 place-items-center rounded-full bg-white/15 sm:size-14">
        <Icon name={icon} size={28} />
      </span>
      <span>{children}</span>
    </>
  );
}

/** A button anywhere inside NewsDesk that starts one of its jobs. */
export function NewsButton({ job, className, children }: { job: keyof typeof JOBS; className: string; children: ReactNode }) {
  const desk = useContext(Ctx)!;
  return (
    <button type="button" className={className} disabled={desk.busy || (job === "test" && !desk.canTest)} onClick={desk[JOBS[job]]}>
      {children}
    </button>
  );
}

/** Keeps a story on the Saved tab, or takes it off. */
export function SaveStory({ id, saved, label }: { id: string; saved: boolean; label?: boolean }) {
  const router = useRouter();
  const [on, setOn] = useState(saved);
  async function flip() {
    setOn(!on);
    try {
      await post(`/api/news/${id}`, { saved: !on });
      router.refresh();
    } catch {
      setOn(on);
    }
  }
  return (
    <button type="button" aria-pressed={on} aria-label={on ? "Remove from saved" : "Save this story"} onClick={flip} className={cx("inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full font-semibold", on ? "text-hi [&_path]:fill-current" : "text-muted hover:text-ink", label && "border border-line px-5")}>
      <Icon name="bookmark" size={24} />
      {label && (on ? "Saved" : "Save this story")}
    </button>
  );
}
