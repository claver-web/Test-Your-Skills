import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getAccount } from "@/lib/accounts";
import { Cast } from "@/components/bubble";
import { Gaze } from "@/components/gaze";
import { PasswordForm } from "@/components/password-form";
import { signInWithGoogle } from "../actions";

export const metadata: Metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  AccessDenied: "Google did not confirm your email address, so we could not sign you in. Use another Google account.",
  Configuration: "Sign-in is not set up correctly on this server. Check the Google keys in .env.local.",
};

export default async function SignIn({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next = "/", error } = await searchParams;
  const id = (await auth())?.user?.id;
  if (id && await getAccount(id)) redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/");

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <Gaze className="shy flex flex-col justify-center bg-panel px-6 py-8 text-white lg:px-16">
        <p className="font-display text-xl font-extrabold lg:absolute lg:top-10">ExamPrep AI</p>
        <Cast size="clamp(4.25rem, 10vw, 9rem)" className="mt-4 lg:mt-0" />
        <p className="mt-8 hidden max-w-lg font-display text-5xl font-extrabold leading-none lg:block">Every exam comes down to four bubbles.</p>
        <p className="mt-4 hidden max-w-md text-lg lg:block">Practise MCQs for UPSC, SSC, Railway and Banking until you know which one to fill in.</p>
      </Gaze>
      <div className="mx-auto flex w-full max-w-md flex-col justify-center px-6 py-8">
      <h1 className="text-4xl font-extrabold leading-none">Sign in to start practising</h1>
      <p className="mt-3 text-base text-muted">Your question bank, test history and progress are saved to your own account, so they follow you on any device.</p>

      {error && (
        <p className="mt-6 rounded-lg border border-bad/40 bg-bad-soft px-4 py-3 text-sm text-bad" role="alert">
          {ERRORS[error] ?? "Sign-in did not work. Please try again."}
        </p>
      )}

      <div className="mt-8">
        <PasswordForm next={next} />
      </div>

      <div className="my-6 flex items-center gap-3 text-xs text-muted" aria-hidden>
        <span className="h-px flex-1 bg-line" />
        or
        <span className="h-px flex-1 bg-line" />
      </div>

      <form action={signInWithGoogle}>
        <input type="hidden" name="next" value={next} />
        <button
          type="submit"
          className="flex w-full items-center justify-center gap-3 rounded-full border-2 border-line bg-surface px-4 py-3 text-base font-semibold transition hover:border-ink"
        >
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
            <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
            <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z" />
            <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 010-9.4l-7.9-6.1a24 24 0 000 21.6l7.9-6.1z" />
            <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
          </svg>
          Continue with Google
        </button>
      </form>
      <p className="mt-6 text-sm text-muted">New here? Google creates your account too, with no password to remember. We only read your name, email and profile picture. If you forget a password there is no reset yet, so keep it safe or use Google.</p>
      </div>
    </main>
  );
}
