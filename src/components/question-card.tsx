"use client";

import { useState } from "react";
import { useGuru } from "./guru";
import { Badge, cx, difficultyTone } from "./ui";

export interface CardQuestion {
  id: string;
  text: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  subject: string;
  topic: string;
  difficulty: string;
  exam: string | null;
  year: number | null;
  source: string;
  sourceName: string;
  sourceUrl: string | null;
  /** Name of the account that added this question to the shared community pool. */
  addedBy?: string;
  /** Access set by whoever added it. */
  access?: string;
  answerFromSource: boolean;
  bookmarked: boolean;
  note: string;
}

const L = (i: number) => String.fromCharCode(65 + i);

export function QuestionMeta({ q }: { q: Pick<CardQuestion, "subject" | "topic" | "difficulty" | "exam" | "year" | "source" | "sourceName" | "sourceUrl" | "addedBy" | "access"> }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Badge tone="brand">{q.subject}</Badge>
      <Badge>{q.topic}</Badge>
      <Badge tone={difficultyTone(q.difficulty)}>{q.difficulty}</Badge>
      {(q.exam || q.year) && <Badge tone="warn">{[q.exam, q.year].filter(Boolean).join(" ")}</Badge>}
      {q.addedBy && <Badge>Added by {q.addedBy}</Badge>}
      {q.access === "paid" && <Badge tone="warn">Paid</Badge>}
      {q.access === "private" && <Badge>Private</Badge>}
      {q.source === "web" &&
        (q.sourceUrl ? (
          <a href={q.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex rounded-md bg-surface-2 px-2 py-0.5 text-xs font-medium text-brand underline">
            Web source ↗
          </a>
        ) : (
          <Badge>Web</Badge>
        ))}
    </div>
  );
}

export function QuestionCard({
  q,
  index,
  revealAll = false,
  large = false,
  onDeleted,
}: {
  q: CardQuestion;
  index?: number;
  revealAll?: boolean;
  large?: boolean;
  onDeleted?: (id: string) => void;
}) {
  const guru = useGuru();
  const [shown, setShown] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [bm, setBm] = useState(q.bookmarked);
  const [note, setNote] = useState(q.note);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(q.note);
  const reveal = revealAll || shown || picked !== null;

  async function patch(body: object) {
    const r = await fetch(`/api/questions/${q.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return r.ok ? r.json() : null;
  }

  return (
    <article className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <div className="mb-3 flex items-start justify-between gap-3">
        <QuestionMeta q={q} />
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={async () => {
              const next = !bm;
              setBm(next);
              if (!(await patch({ bookmarked: next }))) setBm(!next);
            }}
            aria-pressed={bm}
            aria-label={bm ? "Remove bookmark" : "Bookmark question"}
            className={cx("rounded-lg p-1.5 hover:bg-surface-2", bm ? "text-warn" : "text-muted")}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill={bm ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
              <path d="M6 3h12v18l-6-4-6 4V3z" />
            </svg>
          </button>
          {onDeleted && (
            <button
              type="button"
              aria-label="Delete question"
              className="rounded-lg p-1.5 text-muted hover:bg-bad-soft hover:text-bad"
              onClick={async () => {
                if (!confirm("Delete this question from your bank?")) return;
                const r = await fetch(`/api/questions/${q.id}`, { method: "DELETE" });
                if (r.ok) onDeleted(q.id);
              }}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M4 7h16M9 7V4h6v3m-8 0l1 13h8l1-13" />
              </svg>
            </button>
          )}
        </div>
      </div>

      <h3 className={cx("font-serif whitespace-pre-line font-medium leading-relaxed", large ? "text-xl" : "text-lg")}>
        {index !== undefined && <span className="mr-2 text-muted">{index}.</span>}
        {q.text}
      </h3>

      <ul className="mt-4 space-y-2">
        {q.options.map((o, i) => {
          const correct = reveal && i === q.answerIndex;
          const wrong = reveal && picked === i && i !== q.answerIndex;
          return (
            <li key={i}>
              <button
                type="button"
                disabled={reveal}
                onClick={() => setPicked(i)}
                className={cx(
                  "flex w-full items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left transition",
                  large ? "text-lg" : "text-[15px]",
                  correct ? "border-good bg-good-soft" : wrong ? "border-bad bg-bad-soft" : "border-line hover:bg-surface-2 disabled:hover:bg-transparent",
                )}
              >
                <span className="bubble mt-0.5" data-state={correct ? "right" : wrong ? "wrong" : undefined}>{L(i)}</span>
                <span className="font-serif leading-relaxed">{o}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {!reveal && (
          <button type="button" onClick={() => setShown(true)} className="rounded-md bg-ink px-4 py-1.5 text-sm font-semibold text-surface hover:opacity-90">
            Show answer
          </button>
        )}
        <button
          type="button"
          onClick={() => guru.ask("Explain this question simply: why is the correct option right, and why are the others wrong? Add a trick to remember it.", { questionId: q.id })}
          className="rounded-md px-3 py-1.5 text-sm font-semibold text-brand hover:bg-brand-soft"
        >
          Explain this
        </button>
        <button type="button" onClick={() => setEditing((v) => !v)} className="rounded-lg px-3 py-1.5 text-sm text-muted hover:bg-surface-2">
          {note ? "Edit note" : "Add note"}
        </button>
      </div>

      {reveal && (
        <div className={cx("mt-4 rounded-xl bg-surface-2 p-4 leading-relaxed", large ? "text-lg" : "text-[15px]")}>
          <p className="font-semibold">
            Answer: {L(q.answerIndex)}. <span className="font-normal">{q.options[q.answerIndex]}</span>
          </p>
          {q.explanation && <p className="mt-2 whitespace-pre-line text-muted">{q.explanation}</p>}
          {!q.answerFromSource && (
            <p className="mt-2 text-xs text-warn">
              {q.source === "web" ? "Collected from the web: please verify against the source." : "This answer was worked out by the AI because the PDF did not include it. Double-check important ones."}
            </p>
          )}
          <p className="mt-2 text-xs text-muted">Source: {q.sourceName}</p>
        </div>
      )}

      {note && !editing && <p className="mt-3 rounded-lg border-l-4 border-warn bg-warn-soft px-3 py-2 text-sm">📝 {note}</p>}
      {editing && (
        <div className="mt-3 flex gap-2">
          <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={2} maxLength={2000} placeholder="Your note, shortcut or mnemonic…" className="flex-1 rounded-lg border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-brand" />
          <button
            type="button"
            className="self-end rounded-lg bg-brand px-3 py-2 text-sm font-medium text-brand-fg"
            onClick={async () => {
              const r = await patch({ note: draft });
              if (r) {
                setNote(r.note);
                setEditing(false);
              }
            }}
          >
            Save
          </button>
        </div>
      )}
    </article>
  );
}
