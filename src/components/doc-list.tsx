"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge, button, fmtDate } from "./ui";

interface Doc {
  id: string;
  name: string;
  pages: number;
  questionCount: number;
  method: string;
  uploadedAt: string;
  sharedId?: string;
  community?: boolean;
}

const item = "block w-full rounded px-3 py-2 text-left text-sm hover:bg-surface-2 disabled:opacity-50";

export function DocList({ docs }: { docs: Doc[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [gen, setGen] = useState<string | null>(null);
  const [msg, setMsg] = useState<Record<string, string>>({});
  if (!docs.length) return null;

  async function generate(id: string) {
    setGen(id);
    setMsg((m) => ({ ...m, [id]: "" }));
    try {
      const res = await fetch(`/api/documents/${id}/generate`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ count: 10 }) });
      const j = await res.json().catch(() => ({}));
      setMsg((m) => ({
        ...m,
        [id]: res.ok ? `Made ${j.added} new question${j.added === 1 ? "" : "s"}${j.visible ? "." : ". They stay hidden until you turn on Agent questions at the bottom of this page."}` : j.error || "Could not make questions. Please try again.",
      }));
    } catch {
      setMsg((m) => ({ ...m, [id]: "Could not reach the server." }));
    }
    setGen(null);
    router.refresh();
  }

  async function remove(d: Doc) {
    if (!confirm(`Delete "${d.name}", its ${d.questionCount} questions and your history on them?`)) return;
    setBusy(d.id);
    await fetch(`/api/documents/${d.id}`, { method: "DELETE" });
    setBusy(null);
    router.refresh();
  }

  return (
    <ul className="divide-y divide-line border-y border-line">
      {docs.map((d) => (
        <li key={d.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
          <div className="min-w-0">
            <div className="truncate font-semibold">{d.name}</div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
              <span>{d.questionCount} questions</span>
              <span>Added {fmtDate(d.uploadedAt)}</span>
              {d.sharedId && <Badge tone="brand">Sample paper</Badge>}
              {d.community && <Badge tone="brand">Shared by everyone</Badge>}
              {d.method === "vision" && <Badge>Scanned</Badge>}
              {d.method === "sheet" && <Badge>Spreadsheet</Badge>}
              {d.method === "heuristic" && <Badge tone="warn">Basic reading</Badge>}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href={`/practice?docId=${d.id}`} className={button("primary", "px-4 py-1.5")}>
              Practise
            </Link>
            <details className="relative">
              <summary className={button("ghost", "cursor-pointer list-none px-3 py-1.5")} aria-label={`More actions for ${d.name}`}>
                More
              </summary>
              <div className="absolute right-0 z-10 mt-1 w-52 rounded-lg border border-line bg-surface p-1 shadow-lg">
                <Link href={`/library?docId=${d.id}`} className={item}>
                  View questions
                </Link>
                {!d.sharedId && !d.community && (
                  <>
                    <button className={item} disabled={gen === d.id} onClick={() => generate(d.id)}>
                      {gen === d.id ? "Making questions…" : "Make 10 more questions"}
                    </button>
                    <button className={`${item} text-bad`} disabled={busy === d.id} onClick={() => remove(d)}>
                      Delete this PDF
                    </button>
                  </>
                )}
              </div>
            </details>
          </div>
          {msg[d.id] && (
            <p className="basis-full text-sm text-muted" role="status">
              {msg[d.id]}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
