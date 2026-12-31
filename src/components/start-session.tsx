"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

/** A button that makes a practice session on the server and opens it. */
export function StartSession({ session, className, children }: { session: object; className: string; children: ReactNode }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function start() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/sessions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(session) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "Could not start. Please try again.");
      router.push(`/session/${j.id}`);
    } catch (e) {
      setBusy(false);
      setError(e instanceof TypeError ? "Could not reach the server. Check your connection and try again." : (e as Error).message);
    }
  }

  return (
    <>
      <button type="button" className={className} disabled={busy} aria-busy={busy} onClick={start}>
        {busy ? "Starting…" : children}
      </button>
      {error && (
        <span role="alert" className="mt-2 block text-sm font-normal text-bad">
          {error}
        </span>
      )}
    </>
  );
}
