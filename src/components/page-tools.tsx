"use client";

import { useState, type ReactNode } from "react";
import { Icon } from "./icon";
import { button } from "./ui";

/** Opens the browser's print window, where the page can be saved as a PDF. */
export function PrintButton({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <button type="button" className={className ?? button("secondary", "no-print min-h-11")} onClick={() => window.print()}>
      <Icon name="download" size={20} /> {children}
    </button>
  );
}

/** Shares this address with another app, or copies it where sharing is not supported. */
export function ShareButton({ title, path }: { title: string; path: string }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const url = new URL(path, window.location.origin).href;
    try {
      if (navigator.share) return await navigator.share({ title, url });
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* closed without sharing */
    }
  }
  return (
    <button type="button" aria-label="Share this story" onClick={share} className="grid min-h-11 min-w-11 place-items-center rounded-full border border-line px-2.5 text-sm font-semibold text-muted hover:text-ink">
      {copied ? "Link copied" : <Icon name="share" size={20} />}
    </button>
  );
}
