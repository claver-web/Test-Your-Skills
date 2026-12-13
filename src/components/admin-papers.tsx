"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge, button, fmtDate } from "./ui";

export interface OwnDoc {
  id: string;
  name: string;
  questionCount: number;
  uploadedAt: string;
  /** Set when this PDF is already published. */
  paperId: string | null;
}

export interface Published {
  id: string;
  title: string;
  count: number;
  publishedAt: string;
}

export function AdminPapers({ docs, papers }: { docs: OwnDoc[]; papers: Published[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  async function publish(d: OwnDoc) {
    setBusy(d.id);
    setMsg("");
    const r = await fetch("/api/admin/papers", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ docId: d.id }) });
    const j = await r.json().catch(() => ({}));
    setMsg(r.ok ? `Published "${j.paper.title}" with ${j.paper.count} questions. Students get it the next time they open the app.` : j.error || "Could not publish. Please try again.");
    setBusy(null);
    router.refresh();
  }

  async function remove(p: Published) {
    if (!confirm(`Take "${p.title}" away from every student? Their own PDFs are not touched.`)) return;
    setBusy(p.id);
    setMsg("");
    const r = await fetch(`/api/admin/papers/${p.id}`, { method: "DELETE" });
    setMsg(r.ok ? `Removed "${p.title}" for all students.` : "Could not remove it. Please try again.");
    setBusy(null);
    router.refresh();
  }

  return (
    <div className="space-y-10">
      {msg && (
        <p className="rounded-lg border border-line bg-surface-2 px-4 py-3 text-sm" role="status">
          {msg}
        </p>
      )}

      <section>
        <h2 className="mb-1 text-xl font-bold">Published for all students</h2>
        <p className="mb-3 text-sm text-muted">Every student sees these in their Questions list as sample papers, and can practise them.</p>
        {papers.length === 0 ? (
          <p className="rounded-lg border border-dashed border-line px-4 py-6 text-sm text-muted">Nothing published yet. Pick one of your PDFs below.</p>
        ) : (
          <ul className="divide-y divide-line border-y border-line">
            {papers.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <div className="truncate font-semibold">{p.title}</div>
                  <div className="mt-0.5 text-xs text-muted">
                    {p.count} questions · Published {fmtDate(p.publishedAt)}
                  </div>
                </div>
                <button type="button" disabled={busy === p.id} onClick={() => remove(p)} className={button("ghost", "px-3 py-1.5 text-bad")}>
                  {busy === p.id ? "Removing…" : "Remove for everyone"}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold">Your PDFs</h2>
          <Link href="/upload" className={button("ghost", "px-3 py-1.5")}>
            Add a PDF
          </Link>
        </div>
        <p className="mb-3 text-sm text-muted">Check the questions first, then publish. Publishing again after a change updates the students&apos; copy.</p>
        {docs.length === 0 ? (
          <p className="rounded-lg border border-dashed border-line px-4 py-6 text-sm text-muted">You have no PDFs yet. Add one, then come back here to publish it.</p>
        ) : (
          <ul className="divide-y divide-line border-y border-line">
            {docs.map((d) => (
              <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-semibold">{d.name}</span>
                    {d.paperId && <Badge tone="good">Published</Badge>}
                  </div>
                  <div className="mt-0.5 text-xs text-muted">
                    {d.questionCount} questions · Added {fmtDate(d.uploadedAt)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Link href={`/library?docId=${d.id}`} className={button("ghost", "px-3 py-1.5")}>
                    Check questions
                  </Link>
                  <button type="button" disabled={busy === d.id || d.questionCount === 0} onClick={() => publish(d)} className={button("primary", "px-4 py-1.5")}>
                    {busy === d.id ? "Publishing…" : d.paperId ? "Update" : "Publish"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
