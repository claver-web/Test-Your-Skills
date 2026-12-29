"use client";

import { useActionState, useState } from "react";
import { signInWithPassword, signUpWithPassword, type PasswordResult } from "@/app/actions";

const field = "w-full rounded-md border-2 border-line bg-surface px-3 py-2.5 text-base outline-none focus:border-brand";

/** Email + password sign-in and sign-up, switched by two tabs. */
export function PasswordForm({ next }: { next: string }) {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [inState, inAction, inPending] = useActionState<PasswordResult, FormData>(signInWithPassword, undefined);
  const [upState, upAction, upPending] = useActionState<PasswordResult, FormData>(signUpWithPassword, undefined);
  const up = mode === "up";
  const state = up ? upState : inState;
  const pending = up ? upPending : inPending;

  return (
    <div>
      <div role="tablist" aria-label="Sign in or create an account" className="mb-4 flex gap-1 rounded-full bg-surface-2 p-1">
        {(
          [
            ["in", "Sign in"],
            ["up", "Create account"],
          ] as const
        ).map(([m, label]) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={`flex-1 rounded-full px-3 py-2 text-[15px] font-semibold transition ${mode === m ? "bg-surface" : "text-muted hover:text-ink"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <form key={mode} action={up ? upAction : inAction} className="space-y-3">
        <input type="hidden" name="next" value={next} />
        {up && (
          <label className="block text-sm font-medium">
            Name
            <input name="name" required maxLength={60} autoComplete="name" className={`${field} mt-1`} />
          </label>
        )}
        <label className="block text-sm font-medium">
          Email
          <input name="email" type="email" required autoComplete="email" className={`${field} mt-1`} />
        </label>
        <label className="block text-sm font-medium">
          Password
          <input name="password" type="password" required minLength={up ? 8 : undefined} maxLength={128} autoComplete={up ? "new-password" : "current-password"} className={`${field} mt-1`} />
        </label>
        {up && <p className="text-xs text-muted">At least 8 characters.</p>}
        {state?.error && (
          <p className="rounded-lg border border-bad/40 bg-bad-soft px-4 py-3 text-sm text-bad" role="alert">
            {state.error}
          </p>
        )}
        <button type="submit" disabled={pending} className="press w-full rounded-full bg-brand px-4 py-3 text-base font-bold text-brand-fg [--edge:var(--brand-deep)] disabled:opacity-50">
          {pending ? "Please wait…" : up ? "Create account" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
