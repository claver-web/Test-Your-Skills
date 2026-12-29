"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { readNdjson } from "@/lib/ndjson";
import type { Ctx, Msg } from "./guru";
import { button, cx } from "./ui";

const STORAGE_KEY = "guru-chat-v1";

const SUGGESTIONS = [
  "What are my weak topics? Make me a plan.",
  "Make a 10-question quiz on my weakest subject",
  "Explain how to avoid negative marking in SSC/Bank exams",
  "Give me a 30-day revision strategy for UPSC Prelims",
];

export default function ChatPanel({
  open,
  setOpen,
  ctx,
  pending,
}: {
  open: boolean;
  setOpen: (v: boolean) => void;
  ctx?: Ctx;
  pending: { prompt: string; ctx?: Ctx; n: number } | null;
}) {
  const path = usePathname();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const handled = useRef(0);
  const loaded = useRef(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setMsgs(JSON.parse(saved));
    } catch {}
    loaded.current = true;
  }, []);
  useEffect(() => {
    if (!loaded.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(msgs.slice(-30)));
    } catch {}
  }, [msgs]);
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [msgs, status, open]);

  const pageName = path === "/" ? "dashboard" : path.split("/")[1] || "dashboard";

  const send = useCallback(
    async (text: string, context?: Ctx) => {
      const content = text.trim();
      if (!content || busy) return;
      const history: Msg[] = [...msgs, { role: "user", content }];
      setMsgs([...history, { role: "assistant", content: "" }]);
      setInput("");
      setBusy(true);
      setStatus("Thinking…");
      const ac = new AbortController();
      abortRef.current = ac;
      const patch = (fn: (m: Msg) => Msg) => setMsgs((cur) => cur.map((m, i) => (i === cur.length - 1 ? fn(m) : m)));
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: ac.signal,
          body: JSON.stringify({
            messages: history.map(({ role, content }) => ({ role, content })).slice(-20),
            context: { ...(context ?? ctx), page: pageName },
          }),
        });
        if (!res.ok) {
          const j = await res.json().catch(() => ({}));
          throw new Error(j.error || "Chat failed");
        }
        await readNdjson(res, (e) => {
          if (e.t === "text") {
            setStatus("");
            patch((m) => ({ ...m, content: m.content + e.v }));
          } else if (e.t === "status") setStatus(e.v);
          else if (e.t === "link") patch((m) => ({ ...m, links: [...(m.links ?? []), { href: e.href, label: e.label }] }));
          else if (e.t === "error") patch((m) => ({ ...m, content: m.content + `\n\n⚠️ ${e.v}` }));
        });
      } catch (err) {
        if ((err as Error).name !== "AbortError") patch((m) => ({ ...m, content: m.content + `\n\n⚠️ ${(err as Error).message}` }));
      } finally {
        setBusy(false);
        setStatus("");
        abortRef.current = null;
      }
    },
    [busy, msgs, ctx, pageName],
  );

  // Handle ask() calls from question cards
  useEffect(() => {
    if (pending && pending.n !== handled.current) {
      handled.current = pending.n;
      send(pending.prompt, pending.ctx);
    }
  }, [pending, send]);

  return (
    <>

      {open && (
        <div
          role="dialog"
          aria-label="Guru AI mentor chat"
          className="pop-in fixed inset-x-2 bottom-44 top-16 z-50 flex flex-col overflow-hidden origin-bottom-right rounded-2xl border-2 border-line bg-surface shadow-2xl sm:inset-x-auto sm:right-6 sm:w-[420px] md:bottom-24 md:top-auto md:h-[600px] md:max-h-[calc(100vh-7rem)]"
        >
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <div>
              <div className="font-display text-xl font-bold leading-tight">Guru, your AI mentor</div>
              <div className="text-xs text-muted">Doubts, explanations, plans, quizzes</div>
            </div>
            <div className="flex items-center gap-1">
              {msgs.length > 0 && (
                <button className={button("ghost", "px-2 py-1 text-xs")} onClick={() => (abortRef.current?.abort(), setMsgs([]))}>
                  Clear
                </button>
              )}
              <button className={button("ghost", "px-2 py-1")} onClick={() => setOpen(false)} aria-label="Close chat">
                ✕
              </button>
            </div>
          </div>

          {ctx?.questionId && (
            <div className="border-b border-line bg-brand-soft px-4 py-1.5 text-xs text-brand">Guru can see the question you are viewing.</div>
          )}

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
            {msgs.length === 0 && (
              <div className="space-y-3">
                <p className="text-sm text-muted">
                  Hi! I can explain any question, clear concepts from basics to advanced, review your performance and build custom quizzes from your uploaded PDFs.
                </p>
                <div className="flex flex-col gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} onClick={() => send(s)} className="rounded-xl border-2 border-line px-3 py-2 text-left text-[15px] hover:bg-surface-2">
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {msgs.map((m, i) => (
              <div key={i} className={cx("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                <div className={cx("max-w-[92%] rounded-2xl px-3.5 py-2.5 text-[15px] leading-relaxed", m.role === "user" ? "bg-brand text-brand-fg" : "bg-surface-2")}>
                  {m.role === "assistant" ? (
                    <div className="prose-chat">
                      {m.content ? <ReactMarkdown remarkPlugins={[remarkGfm]} disallowedElements={["img"]}>{m.content}</ReactMarkdown> : busy && i === msgs.length - 1 ? <span className="text-muted">{status || "Thinking…"}</span> : null}
                      {m.links?.map((l) => (
                        <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className={button("primary", "mt-2 w-full text-center")}>
                          {l.label}
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <span className="whitespace-pre-wrap">{m.content}</span>
                  )}
                </div>
              </div>
            ))}
            {busy && status && msgs[msgs.length - 1]?.content && <div className="text-xs text-muted">{status}</div>}
            <div ref={endRef} />
          </div>

          <form
            className="flex items-end gap-2 border-t border-line p-3"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
              rows={1}
              placeholder="Ask a doubt…"
              aria-label="Message Guru"
              className="max-h-32 min-h-[40px] flex-1 resize-none rounded-xl border-2 border-line bg-surface px-3 py-2 text-base outline-none focus:border-brand"
            />
            {busy ? (
              <button type="button" className={button("secondary")} onClick={() => abortRef.current?.abort()}>
                Stop
              </button>
            ) : (
              <button type="submit" className={button("primary")} disabled={!input.trim()}>
                Send
              </button>
            )}
          </form>
        </div>
      )}
    </>
  );
}
