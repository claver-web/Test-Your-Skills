"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BOARDS, SIZES, type Size } from "@/lib/exams";
import type { ExamReady, PaperReady } from "@/lib/mock";
import { button, cx } from "./ui";

const LABEL: Record<string, string> = { objective: "Objective test", written: "Written answers", interview: "Interview", info: "Not a written test" };
const SIZE_NAME: Record<Size, string> = { full: "Full paper", half: "Half paper", quick: "Quick test" };

export function MockSetup({ exams, ai }: { exams: ExamReady[]; ai: boolean }) {
  const [id, setId] = useState(exams[0].id);
  const [stageId, setStageId] = useState(exams[0].stages[0].id);
  const exam = exams.find((e) => e.id === id) ?? exams[0];
  const at = Math.max(0, exam.stages.findIndex((s) => s.id === stageId));
  const stage = exam.stages[at];

  function choose(next: string) {
    const e = exams.find((x) => x.id === next);
    if (!e) return;
    setId(e.id);
    setStageId(e.stages[0].id);
    try {
      localStorage.setItem("mock-exam", e.id);
    } catch {}
  }
  // Come back to the exam the student is preparing for.
  useEffect(() => {
    try {
      const saved = localStorage.getItem("mock-exam");
      if (saved) choose(saved);
    } catch {}
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="overflow-hidden rounded-2xl bg-surface">
      <div className="bg-panel p-5 text-white sm:p-7">
        <label htmlFor="exam" className="block font-semibold">
          Your exam
        </label>
        <select id="exam" value={id} onChange={(e) => choose(e.target.value)} className="mt-2 h-14 w-full max-w-xl cursor-pointer rounded-md border-2 border-white bg-surface px-4 text-lg font-bold text-ink">
          {BOARDS.map((b) => (
            <optgroup key={b} label={b}>
              {exams
                .filter((e) => e.board === b)
                .map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}: {e.full}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </div>

      <div className="p-5 sm:p-7">
        <h2 className="text-xl font-bold">Your route to selection</h2>
        <ol className="mt-4 flex flex-col gap-2 md:flex-row md:gap-0">
          {exam.stages.map((s, i) => (
            <li key={s.id} className="relative flex-1 md:pr-3">
              {i < exam.stages.length - 1 && <span aria-hidden className="absolute left-14 right-1 top-5 hidden h-0.5 bg-line md:block" />}
              <button type="button" aria-pressed={i === at} onClick={() => setStageId(s.id)} className="group relative flex w-full items-center gap-3 rounded-lg text-left md:flex-col md:items-start md:gap-2">
                <span className={cx("grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 font-display text-lg font-bold ring-4 ring-surface transition-colors", i === at ? "border-brand bg-brand text-brand-fg" : "border-[var(--ring)] bg-surface group-hover:border-brand")}>{i + 1}</span>
                <span>
                  <span className={cx("block font-display text-lg font-bold leading-tight", i === at && "text-brand")}>{s.name}</span>
                  <span className="block text-sm text-muted">{LABEL[s.kind]}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>

        <section key={exam.id + stage.id} className="mt-7 border-t-2 border-line/60 pt-6" aria-labelledby="stage">
          <h3 id="stage" className="text-3xl font-extrabold">
            {exam.name} {stage.name}
          </h3>
          <p className="read mt-2 text-muted">{stage.about}</p>
          {stage.papers ? (
            <ObjectiveStage exam={exam} stageId={stage.id} papers={stage.papers} />
          ) : stage.sets ? (
            <AnswerStage exam={exam.id} stage={stage.id} interview={stage.kind === "interview"} sets={stage.sets} ai={ai} />
          ) : (
            <p className="mt-5 rounded-xl bg-surface-2 px-4 py-3">There is no question paper at this stage, so there is nothing to practise here. Prepare for it early, as many candidates leave it too late.</p>
          )}
        </section>
      </div>
    </div>
  );
}

function PaperTabs({ items, value, onChange, label }: { items: { id: string; name: string }[]; value: string; onChange: (id: string) => void; label: string }) {
  if (items.length < 2) return null;
  return (
    <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label={label}>
      {items.map((p) => (
        <button key={p.id} type="button" aria-pressed={p.id === value} onClick={() => onChange(p.id)} className={cx("rounded-full border-2 px-4 py-1.5 font-semibold", p.id === value ? "border-brand bg-brand-soft text-brand" : "border-line hover:border-brand")}>
          {p.name}
        </button>
      ))}
    </div>
  );
}

function ObjectiveStage({ exam, stageId, papers }: { exam: ExamReady; stageId: string; papers: PaperReady[] }) {
  const router = useRouter();
  const [paperId, setPaperId] = useState(papers[0].id);
  const [size, setSize] = useState<Size>("full");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const paper = papers.find((p) => p.id === paperId) ?? papers[0];

  const full = paper.sections.reduce((n, s) => n + s.count, 0);
  const rows = paper.sections.map((s) => {
    const want = Math.max(1, Math.round(s.count * SIZES[size]));
    return { ...s, want, set: Math.min(want, s.ready) };
  });
  const set = rows.reduce((n, s) => n + s.set, 0);
  const marks = Math.round(rows.reduce((n, s) => n + s.set * s.marks, 0));
  const minutes = Math.round((paper.minutes * set) / full);
  const short = rows.filter((s) => s.set < s.want);
  const past = rows.reduce((n, s) => n + Math.min(s.set, s.past), 0);

  async function start() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/mock", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ exam: exam.id, stage: stageId, paper: paper.id, size }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "Could not start the test. Please try again.");
      router.push(`/exam/${j.id}`);
    } catch (e) {
      setError(e instanceof TypeError ? "Could not reach the server. Check your connection and try again." : (e as Error).message);
      setBusy(false);
    }
  }

  const num = "py-3 pl-3 text-right tabular-nums";
  return (
    <>
      <PaperTabs items={papers} value={paper.id} onChange={setPaperId} label="Paper" />
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">Sections of this test</caption>
            <thead className="border-b-2 border-line text-sm text-muted">
              <tr>
                <th className="py-2 font-semibold">Section</th>
                <th className="py-2 pl-3 text-right font-semibold">Questions</th>
                <th className="py-2 pl-3 text-right font-semibold">Marks</th>
                <th className="hidden py-2 pl-3 text-right font-semibold sm:table-cell">Right / wrong</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.name} className={cx("border-b border-line/70", !s.set && "text-muted")}>
                  <th scope="row" className="py-3 font-semibold">
                    {s.name}
                    {!s.set && <span className="block text-sm font-normal">Not available yet</span>}
                  </th>
                  <td className={num}>{s.set < s.want ? `${s.set} of ${s.want}` : s.set}</td>
                  <td className={num}>{Math.round(s.set * s.marks)}</td>
                  <td className={cx(num, "hidden sm:table-cell")}>
                    +{s.marks} / {s.negative ? `−${s.negative}` : "0"}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="font-display text-lg font-bold">
                <th scope="row" className="py-3">
                  Total
                </th>
                <td className={num}>{set}</td>
                <td className={num}>{marks}</td>
                <td className="hidden sm:table-cell" />
              </tr>
            </tfoot>
          </table>
          <p className="mt-2 text-sm text-muted">
            {past > 0 ? `Up to ${past} of these are past ${exam.board} questions. ` : `There are no past ${exam.board} papers here yet. `}
            {past < set && `${past ? "The rest" : "These questions"} match the subject and come from other papers`}
            {past < set && (rows.some((s) => s.made && s.set) ? ", with Reasoning made fresh by the app. " : ". ")}
            <Link href="/upload" className="font-semibold text-brand hover:underline">
              Add past papers
            </Link>
          </p>
        </div>

        <div className="rounded-xl bg-surface-2 p-5">
          <fieldset>
            <legend className="font-semibold">Length</legend>
            <div className="mt-2 grid grid-cols-3 gap-1 rounded-lg bg-surface p-1 lg:grid-cols-1 xl:grid-cols-3">
              {(["full", "half", "quick"] as const).map((s) => (
                <button key={s} type="button" aria-pressed={s === size} onClick={() => setSize(s)} className={cx("rounded-md px-2 py-2 text-[15px] font-semibold", s === size ? "bg-brand text-brand-fg" : "hover:bg-surface-2")}>
                  {SIZE_NAME[s]}
                </button>
              ))}
            </div>
          </fieldset>
          <p className="mt-4 font-display text-3xl font-extrabold tabular-nums">{minutes} minutes</p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-[15px] marker:text-brand">
            <li>No hints, and no answers until the end.</li>
            <li>You cannot go back to an earlier question.</li>
            <li>The clock keeps running if you leave.</li>
            <li>Exit marks the test. Questions left count as not attempted.</li>
          </ul>
          {short.length > 0 && set >= 10 && <p className="mt-4 rounded-lg bg-warn-soft px-3 py-2 text-sm text-warn">Shorter than the real paper: more {short.map((s) => s.name).join(" and ")} questions are needed. The time is reduced to match.</p>}
          {error && (
            <p role="alert" className="mt-4 rounded-lg bg-bad-soft px-3 py-2 text-bad">
              {error}
            </p>
          )}
          {set < 10 ? (
            <p className="mt-4 rounded-lg bg-warn-soft px-3 py-2 text-warn">{size === "full" ? "There are not enough questions for this paper yet." : "Too few questions at this length. Choose a longer paper."}</p>
          ) : (
            <button type="button" onClick={start} disabled={busy} className={button("primary", "mt-5 w-full py-3 text-lg")}>
              {busy ? "Preparing your paper…" : "Start test"}
            </button>
          )}
        </div>
      </div>
    </>
  );
}

function AnswerStage({ exam, stage, interview, sets, ai }: { exam: string; stage: string; interview: boolean; sets: { id: string; name: string }[]; ai: boolean }) {
  const [set, setSet] = useState(sets[0].id);
  return (
    <>
      <PaperTabs items={sets} value={set} onChange={setSet} label={interview ? "Interview" : "Paper"} />
      <div className="mt-6 max-w-2xl rounded-xl bg-surface-2 p-5">
        <h4 className="text-lg font-bold">{interview ? "Practice interview" : "Answer writing practice"}</h4>
        <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-brand">
          <li>{interview ? "The board asks one question at a time. Type what you would say." : "Write your answers against the clock, one question at a time."}</li>
          <li>You cannot go back to an earlier question.</li>
          <li>The AI examiner then marks each answer and shows what a strong one covers.</li>
        </ul>
        <p className="mt-3 text-sm text-muted">These are practice questions in the exam&apos;s style, not past-year questions. AI marks are a guide, not an official score. Marking uses one AI use.</p>
        {ai ? (
          <Link href={`/exam/answer?exam=${exam}&stage=${stage}&set=${set}`} className={button("primary", "mt-5 px-8 py-2.5 text-lg")}>
            {interview ? "Start interview" : "Start writing"}
          </Link>
        ) : (
          <p className="mt-4 text-warn">Marking needs an AI key, which is not set up on this server.</p>
        )}
      </div>
    </>
  );
}
