"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BOARDS, SIZES, type Size } from "@/lib/exams";
import type { ExamReady, PaperReady } from "@/lib/mock";
import { BOARD_ICON, Icon } from "./icon";
import { cx } from "./ui";

const LENGTHS: { id: Size; name: string }[] = [
  { id: "full", name: "Full Paper" },
  { id: "half", name: "Half Paper" },
  { id: "quick", name: "Quick Test" },
];
const MIN = 10; // the server refuses shorter tests

interface Test {
  key: string;
  exam: ExamReady;
  stage: string;
  paper: PaperReady;
  title: string;
}

/** What a paper comes to at this length, with the questions there are. */
function sizeUp(paper: PaperReady, size: Size) {
  const sections = paper.sections.map((s) => {
    const want = Math.max(1, Math.round(s.count * SIZES[size]));
    return { name: s.name, want, count: Math.min(want, s.ready), marks: s.marks, negative: s.negative, past: Math.min(want, s.past) };
  });
  const sum = (f: (s: (typeof sections)[number]) => number) => sections.reduce((n, s) => n + f(s), 0);
  const count = sum((s) => s.count);
  return { sections, count, whole: count >= sum((s) => s.want), marks: Math.round(sum((s) => s.count * s.marks)), past: sum((s) => s.past), minutes: Math.round((paper.minutes * count) / paper.sections.reduce((n, s) => n + s.count, 0)) };
}

const START = "press inline-flex items-center justify-center gap-2 rounded-full bg-[linear-gradient(90deg,#1b66ff,#8a4be8)] font-semibold text-white hover:brightness-115 disabled:opacity-50";

export function MockBrowser({ exams }: { exams: ExamReady[] }) {
  const router = useRouter();
  const [board, setBoard] = useState("");
  const [size, setSize] = useState<Size>("full");
  const [q, setQ] = useState("");
  const [mine, setMine] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  // The exam this student chose last time is featured.
  useEffect(() => {
    try {
      setMine(localStorage.getItem("mock-exam") ?? "");
    } catch {}
  }, []);

  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const tests: Test[] = exams.flatMap((exam) =>
    exam.stages.flatMap((s) => (s.papers ?? []).map((paper) => ({ key: `${exam.id}/${s.id}/${paper.id}`, exam, stage: s.id, paper, title: `${exam.name} • ${s.name}${s.papers!.length > 1 ? ` • ${paper.name}` : ""}` }))),
  );
  const shown = tests.filter((t) => (!board || t.exam.board === board) && words.every((w) => `${t.title} ${t.exam.full} ${t.exam.board} ${t.paper.sections.map((s) => s.name).join(" ")}`.toLowerCase().includes(w)));
  const top = shown.find((t) => t.exam.id === mine) ?? shown[0];

  async function start(t: Test) {
    setBusy(t.key);
    setError("");
    try {
      const res = await fetch("/api/mock", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ exam: t.exam.id, stage: t.stage, paper: t.paper.id, size }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "Could not start the test. Please try again.");
      try {
        localStorage.setItem("mock-exam", t.exam.id);
      } catch {}
      router.push(`/exam/${j.id}`);
    } catch (e) {
      setError(e instanceof TypeError ? "Could not reach the server. Check your connection and try again." : (e as Error).message);
      setBusy("");
    }
  }

  const pill = (on: boolean) => cx("inline-flex min-h-11 items-center gap-2 rounded-full border px-4 font-medium transition-colors", on ? "border-fill bg-fill text-white" : "border-line bg-surface hover:bg-surface-2");
  const feature = top && sizeUp(top.paper, size);
  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-[1.75rem] border border-line bg-[#12234f]/80 p-2 xl:flex-row xl:items-center xl:rounded-full">
        <label className="flex min-h-12 flex-1 items-center gap-3 px-4">
          <Icon name="search" className="shrink-0 text-muted" />
          <span className="sr-only">Search exams and tests</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search exams, papers or subjects…" className="w-full bg-transparent text-lg outline-none placeholder:text-muted" />
        </label>
        <div role="group" aria-label="Length of the test" className="flex flex-wrap gap-2">
          {LENGTHS.map((l) => (
            <button key={l.id} type="button" aria-pressed={size === l.id} onClick={() => setSize(l.id)} className={pill(size === l.id)}>
              {l.name}
            </button>
          ))}
        </div>
      </div>
      <div role="group" aria-label="Exam board" className="flex flex-wrap gap-2.5">
        {["", ...BOARDS].map((b) => (
          <button key={b} type="button" aria-pressed={board === b} onClick={() => setBoard(b)} className={pill(board === b)}>
            <Icon name={BOARD_ICON[b] ?? "list"} size={20} className={board === b ? "" : "text-hi"} /> {b || "All Exams"}
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="rounded-2xl bg-bad-soft px-5 py-4 text-bad">
          {error}
        </p>
      )}

      {top && feature ? (
        <section aria-label="Featured test" className="grid items-center gap-6 rounded-3xl border-2 border-[#5b7cff] bg-[linear-gradient(100deg,#0d3478,#1a2466_55%,#43247e)] p-6 lg:grid-cols-[1.2fr_1fr_1fr] lg:divide-x lg:divide-white/15 xl:grid-cols-[1.4fr_1.1fr_1.1fr_auto]">
          <div>
            <p className="flex items-center gap-2 font-semibold text-hi">
              <Icon name="bolt" size={19} className="[&_path]:fill-current" /> {top.exam.id === mine ? "YOUR EXAM" : "FEATURED MOCK TEST"}
            </p>
            <h2 className="mt-1 text-2xl font-bold">{top.title}</h2>
            <p className="mt-1 text-[#c3cff0]">{top.exam.full}</p>
            <p className="mt-3 flex flex-wrap items-center gap-x-2 font-medium">
              {feature.count} Questions • {feature.marks} Marks • <Icon name="clock" size={18} /> {feature.minutes} Mins
            </p>
            {feature.past > 0 && <p className="mt-1 text-sm text-good">Up to {feature.past} from past {top.exam.board} papers</p>}
          </div>
          <div className="lg:px-6">
            <h3 className="font-semibold text-[#c3cff0]">Sections</h3>
            <ul className="mt-2 space-y-1.5">
              {feature.sections.map((s) => (
                <li key={s.name} className="flex justify-between gap-3">
                  <span>{s.name}</span>
                  <span className="tabular-nums text-[#c3cff0]">
                    {s.count} × {s.marks}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-sm text-[#c3cff0]">Wrong answer: {[...new Set(feature.sections.map((s) => (s.negative ? `−${s.negative}` : "no loss")))].join(" or ")}</p>
          </div>
          <div className="lg:pl-6">
            <h3 className="font-semibold text-[#c3cff0]">Exam rules</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 marker:text-hi">
              <li>One clock for the whole paper</li>
              <li>You only move forward</li>
              <li>Answers come at the end</li>
              <li>Leaving does not stop the clock</li>
            </ul>
          </div>
          <div className="lg:col-span-3 lg:!border-0 xl:col-span-1 xl:pl-6">
            <button type="button" disabled={!!busy || feature.count < MIN} onClick={() => start(top)} className={cx(START, "min-h-14 w-full px-8 text-xl")}>
              {busy === top.key ? "Preparing…" : feature.count < MIN ? "Coming Soon" : "Start Test"} <Icon name="next" />
            </button>
          </div>
        </section>
      ) : (
        <p className="rounded-3xl bg-surface px-6 py-10 text-center text-lg text-muted">No test matches “{q}”. Try an exam name such as SSC or Railway.</p>
      )}

      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {shown
          .filter((t) => t !== top)
          .map((t) => {
            const d = sizeUp(t.paper, size);
            const soon = d.count < MIN;
            return (
              <li key={t.key} className="answer flex flex-col rounded-2xl p-5">
                <div className="flex flex-wrap gap-2 text-xs font-bold">
                  <span className="rounded-full bg-surface-2 px-2.5 py-0.5">FREE</span>
                  {d.past > 0 && <span className="gold rounded-full px-2.5 py-0.5">PAST QUESTIONS</span>}
                  {!d.whole && !soon && <span className="rounded-full bg-warn-soft px-2.5 py-0.5 text-warn">SHORTER THAN REAL PAPER</span>}
                </div>
                <div className="mt-3 flex flex-1 gap-4">
                  <Icon name="clock" size={46} className="mt-1 shrink-0 text-muted" />
                  <div>
                    <h3 className="text-lg font-bold leading-snug">{t.title}</h3>
                    <p className="mt-1 text-muted">{soon ? "Not enough questions yet" : `${d.count} Questions • ${d.marks} Marks • ${d.minutes} Mins`}</p>
                    <p className="text-sm text-muted">{t.paper.sections.map((s) => s.name).join(", ")}</p>
                  </div>
                </div>
                <button type="button" disabled={!!busy || soon} onClick={() => start(t)} aria-label={`Start ${t.title}`} className={cx(START, "mt-4 min-h-10 self-end px-5")}>
                  {busy === t.key ? "Preparing…" : soon ? "Coming Soon" : "Start Test"} <Icon name="next" size={18} />
                </button>
              </li>
            );
          })}
      </ul>
    </div>
  );
}
