"use client";

import dynamic from "next/dynamic";
import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from "react";

export interface Ctx {
  questionId?: string;
  sessionId?: string;
}
export interface Msg {
  role: "user" | "assistant";
  content: string;
  links?: { href: string; label: string }[];
}

interface GuruApi {
  /** Open the chat and optionally send a prompt about a given question. */
  ask: (prompt: string, ctx?: Ctx) => void;
  /** Pages call this so Guru knows what the student is looking at. */
  setContext: (ctx: Ctx | undefined) => void;
}

const GuruCtx = createContext<GuruApi>({ ask: () => {}, setContext: () => {} });
export const useGuru = () => useContext(GuruCtx);

/** The chat panel (and the markdown library it needs) loads only when Guru is first opened. */
const ChatPanel = dynamic(() => import("./guru-panel"), { ssr: false });

export function GuruProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [ctx, setCtxState] = useState<Ctx | undefined>();
  const [pending, setPending] = useState<{ prompt: string; ctx?: Ctx; n: number } | null>(null);
  const counter = useRef(0);
  const everOpened = useRef(false);
  if (open) everOpened.current = true;

  const api = useMemo<GuruApi>(
    () => ({
      ask: (prompt, c) => {
        if (c) setCtxState(c);
        setOpen(true);
        setPending({ prompt, ctx: c, n: ++counter.current });
      },
      setContext: (c) => setCtxState(c),
    }),
    [],
  );

  return (
    <GuruCtx.Provider value={api}>
      {children}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close Guru chat" : "Ask Guru, your AI mentor"}
        className="fixed bottom-20 right-4 z-40 flex h-14 items-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-brand-fg shadow-lg transition hover:scale-[1.03] md:bottom-6 md:right-6"
      >
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z" />
        </svg>
        <span className="hidden sm:inline">Ask Guru</span>
      </button>

      {(open || everOpened) && <ChatPanel open={open} setOpen={setOpen} ctx={ctx} pending={pending} />}
    </GuruCtx.Provider>
  );
}

