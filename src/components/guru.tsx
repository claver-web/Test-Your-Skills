"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Bubble } from "./bubble";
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
  // Exam pages have no mentor on hand, and its button would cover the test options.
  const exam = usePathname().startsWith("/mock");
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
        hidden={exam}
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close Guru chat" : "Ask Guru, your AI mentor"}
        className="no-print fixed bottom-5 right-4 z-40 flex items-center gap-2.5 [&[hidden]]:hidden rounded-full bg-fill p-1.5 text-base font-bold text-white transition-transform hover:-rotate-2 active:scale-95 sm:pr-5 md:bottom-6 md:right-6"
      >
        <Bubble letter="G" state="on" size="3rem" className="[--c:var(--hi)] [--on-c:#0a1a3f]" />
        <span className="hidden sm:inline">Ask Guru</span>
      </button>

      {(open || everOpened) && <ChatPanel open={open} setOpen={setOpen} ctx={ctx} pending={pending} />}
    </GuruCtx.Provider>
  );
}

