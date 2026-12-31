"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "./icon";

const field = "min-h-12 w-full rounded-2xl border border-line bg-[#1a2b57]/70 px-5 outline-none placeholder:text-muted focus:border-brand";

export function ContactForm({ exams }: { exams: string[] }) {
  const [state, setState] = useState<"" | "sending" | "sent">("");
  const [error, setError] = useState("");

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "Your message could not be sent. Please try again.");
      form.reset();
      setState("sent");
    } catch (x) {
      setError(x instanceof TypeError ? "Could not reach the server. Check your connection and try again." : (x as Error).message);
      setState("");
    }
  }

  return (
    <form onSubmit={send} className="grid gap-3 md:grid-cols-3">
      <input name="name" required maxLength={100} autoComplete="name" aria-label="Full name" placeholder="Full Name" className={field} />
      <input name="email" type="email" required maxLength={200} autoComplete="email" aria-label="Email address" placeholder="Email Address" className={field} />
      <select name="exam" aria-label="Your exam" defaultValue="" className={field}>
        <option value="">Select Exam</option>
        {exams.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
      <textarea name="message" required minLength={5} maxLength={3000} rows={3} aria-label="Your message" placeholder="Your Message" className={`${field} py-3 md:col-span-2`} />
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px]" />
      <button disabled={state === "sending"} className="gold press inline-flex min-h-13 items-center justify-center gap-2 self-end rounded-full px-6 text-lg font-bold hover:brightness-105 disabled:opacity-60">
        {state === "sending" ? "Sending…" : "Send Message"} <Icon name="next" />
      </button>
      <p role="status" className="font-semibold text-good empty:hidden md:col-span-3">
        {state === "sent" ? "Thank you. Your message has been sent." : ""}
      </p>
      {error && (
        <p role="alert" className="text-bad md:col-span-3">
          {error}
        </p>
      )}
    </form>
  );
}
