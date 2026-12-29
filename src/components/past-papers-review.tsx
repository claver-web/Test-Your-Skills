"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { PendingQuestion } from "@/lib/pyq-queue";
import { Bubble } from "./bubble";
import { Badge, button, cx } from "./ui";

export function PastPapersReview({ items }: { items: PendingQuestion[] }) {
  const router = useRouter();
  const [exam, setExam] = useState("");
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [gone, setGone] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null);

  const left = items.filter((x) => !gone.has(x.id));
  const exams = [...new Set(left.map((x) => x.q.exam ?? "Other"))];
  const shown = left.filter((x) => !exam || x.q.exam === exam).slice(0, 50);
  const chosen = shown.filter((x) => picked.has(x.id)).map((x) => x.id);

  async function settle(ids: string[], approve: boolean) {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/past-papers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids, approve }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "Could not save. Please try again.");
      setGone((g) => new Set([...g, ...ids]));
      setPicked(new Set());
      setMessage({ text: approve ? `Approved ${j.added}. They are in Mock test now.` : `Rejected ${j.removed}.` });
      router.refresh();
    } catch (e) {
      setMessage({ text: (e as Error).message, bad: true });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      {message && (
        <p role="status" className={cx("mb-4 rounded-xl px-4 py-3", message.bad ? "bg-bad-soft text-bad" : "bg-good-soft text-good")}>
          {message.text}
        </p>
      )}
      {left.length === 0 ? (
        <p className="rounded-2xl bg-surface p-8 text-lg">Nothing to check right now. New questions appear here after each nightly search.</p>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Exam">
            {["", ...exams].map((e) => (
              <button key={e} type="button" aria-pressed={exam === e} onClick={() => (setExam(e), setPicked(new Set()))} className={cx("rounded-full border-2 px-4 py-1.5 font-semibold", exam === e ? "border-brand bg-brand text-brand-fg" : "border-line bg-surface hover:border-brand")}>
                {e || "All"} ({e ? left.filter((x) => x.q.exam === e).length : left.length})
              </button>
            ))}
          </div>
          <div className="sticky top-2 z-20 mb-4 flex flex-wrap items-center gap-3 rounded-2xl border-2 border-line bg-surface p-3">
            <label className="flex cursor-pointer items-center gap-2 font-semibold">
              <input type="checkbox" className="h-5 w-5 accent-[var(--brand)]" checked={chosen.length === shown.length} onChange={(e) => setPicked(new Set(e.target.checked ? shown.map((x) => x.id) : []))} />
              Select these {shown.length}
            </label>
            <span className="ml-auto flex gap-2">
              <button type="button" className={button("danger")} disabled={busy || !chosen.length} onClick={() => settle(chosen, false)}>
                Reject{chosen.length ? ` ${chosen.length}` : ""}
              </button>
              <button type="button" className={button("primary")} disabled={busy || !chosen.length} onClick={() => settle(chosen, true)}>
                Approve{chosen.length ? ` ${chosen.length}` : ""}
              </button>
            </span>
          </div>
          <ul className="space-y-4">
            {shown.map(({ id, q }) => (
              <li key={id} className="rounded-2xl bg-surface p-5">
                <label className="flex cursor-pointer items-start gap-4">
                  <input
                    type="checkbox"
                    className="mt-1.5 h-5 w-5 shrink-0 accent-[var(--brand)]"
                    checked={picked.has(id)}
                    onChange={() =>
                      setPicked((p) => {
                        const n = new Set(p);
                        if (!n.delete(id)) n.add(id);
                        return n;
                      })
                    }
                  />
                  <span className="read whitespace-pre-line text-lg font-semibold">{q.text}</span>
                </label>
                <ul className="mt-3 grid gap-2 pl-9 sm:grid-cols-2">
                  {q.options.map((o, i) => (
                    <li key={i} className={cx("flex items-center gap-3 rounded-xl p-2", i === q.answerIndex && "bg-good-soft font-semibold")}>
                      <Bubble letter={String.fromCharCode(65 + i)} state={i === q.answerIndex ? "right" : undefined} />
                      {o}
                    </li>
                  ))}
                </ul>
                {q.explanation && <p className="mt-3 pl-9 text-muted">{q.explanation}</p>}
                <div className="mt-3 flex flex-wrap items-center gap-2 pl-9">
                  <Badge tone="warn">
                    {q.exam} {q.year}
                  </Badge>
                  <Badge tone="brand">{q.subject}</Badge>
                  <span className="text-sm text-muted">{q.sourceName}</span>
                  {q.sourceUrl && (
                    <a href={q.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand underline">
                      Open source
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
          {left.filter((x) => !exam || x.q.exam === exam).length > shown.length && <p className="mt-4 text-muted">Showing the first 50. More appear as you work through them.</p>}
        </>
      )}
    </div>
  );
}
