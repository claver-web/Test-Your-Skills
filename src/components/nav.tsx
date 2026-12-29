"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { signOutAction } from "@/app/actions";
import { Bubble } from "./bubble";
import { cx } from "./ui";

export interface Me {
  name: string;
  email: string;
  image: string | null;
  admin?: boolean;
  pro: boolean;
  left: number;
  limit: number;
}

const ADMIN_LINK = { href: "/admin", label: "Sample papers", short: "Admin", icon: "M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4zm-3 9l2 2 4-4" };

const BASE_LINKS = [
  { href: "/", label: "Home", icon: "M3 12l9-9 9 9M5 10v10h5v-6h4v6h5V10" },
  { href: "/learn", label: "Learn", icon: "M12 3L2 8l10 5 10-5-10-5zM6 10.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-5.5" },
  { href: "/current-affairs", label: "Current Affairs", short: "News", icon: "M4 5h13a2 2 0 012 2v12H6a2 2 0 01-2-2V5zm15 4h2v8a2 2 0 01-2 2M8 9h7M8 13h7" },
  { href: "/library", label: "Questions", icon: "M4 5a2 2 0 012-2h12a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm4 4h8M8 13h8" },
  { href: "/practice", label: "Practice", icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" },
  { href: "/mock", label: "Mock test", short: "Test", icon: "M12 7v5l3 2M12 21a9 9 0 100-18 9 9 0 000 18z" },
];

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  return (
    <button
      type="button"
      onClick={() => {
        const next = !dark;
        setDark(next);
        document.documentElement.classList.toggle("dark", next);
        try {
          localStorage.setItem("theme", next ? "dark" : "light");
        } catch {}
      }}
      className="flex w-full items-center gap-3 rounded-full px-3.5 py-2 text-[15px] text-muted hover:text-ink"
      aria-label="Toggle dark mode"
    >
      <Icon d={dark ? "M12 3v2m0 14v2M5 12H3m18 0h-2m-2.6-6.4l-1.4 1.4M7 17l-1.4 1.4m0-12.8L7 7m10 10l1.4 1.4M12 8a4 4 0 100 8 4 4 0 000-8z" : "M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"} />
      <span className="hidden lg:inline">{dark ? "Light mode" : "Dark mode"}</span>
    </button>
  );
}

export function Nav({ me }: { me: Me | null }) {
  const path = usePathname();
  const LINKS = me?.admin ? [...BASE_LINKS, ADMIN_LINK] : BASE_LINKS;
  const active = (href: string) =>
    href === "/" ? path === "/" : path.startsWith(href) || (href === "/library" && ["/upload", "/study", "/pyq"].some((p) => path.startsWith(p)));
  return (
    <>
      {/* Desktop rail: every page is a bubble on an answer sheet; the current one is filled in. */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-20 flex-col overflow-y-auto bg-surface px-3 py-5 md:flex lg:w-60 lg:px-4">
        <Link href="/" className="mb-7 flex items-center gap-3 px-1">
          <Bubble letter="E" state="on" size="2.75rem" className="[--c:var(--hi)] [--on-c:#10233f]" />
          <span className="hidden font-display text-xl font-extrabold leading-none lg:inline">ExamPrep AI</span>
        </Link>
        <nav className="flex-1 space-y-1" aria-label="Main">
          {LINKS.map((l) => {
            const on = active(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={on ? "page" : undefined}
                title={l.label}
                className={cx(
                  "group flex items-center gap-3 rounded-full p-1 text-base transition-colors",
                  on ? "font-bold text-ink" : "font-medium text-muted hover:text-ink",
                )}
              >
                <span
                  className={cx(
                    "grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 transition-colors",
                    on ? "border-omr bg-omr text-brand-fg" : "border-line group-hover:border-omr",
                  )}
                  aria-hidden
                >
                  <Icon d={l.icon} />
                </span>
                <span className="hidden lg:inline">{l.label}</span>
                <span className="sr-only lg:hidden">{l.label}</span>
              </Link>
            );
          })}
        </nav>
        <ThemeToggle />
        {me && (
          <div className="mt-2 border-t-2 border-line pt-3">
            <Link href="/pricing" className="flex items-center gap-2.5 rounded-xl px-1.5 py-1.5 hover:bg-surface-2" title={me.email}>
              {me.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={me.image} alt="" width={32} height={32} referrerPolicy="no-referrer" className="h-8 w-8 shrink-0 rounded-full" />
              ) : (
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-surface-2 text-sm font-bold">{me.name.slice(0, 1).toUpperCase()}</span>
              )}
              <span className="hidden min-w-0 lg:block">
                <span className="block truncate text-sm font-semibold leading-tight">{me.name}</span>
                <span className="block text-xs text-muted">{me.pro ? "Pro plan" : `Free, ${me.left} AI ${me.left === 1 ? "use" : "uses"} left`}</span>
              </span>
            </Link>
            <form action={signOutAction}>
              <button type="submit" className="mt-1 w-full rounded-full px-3 py-1.5 text-left text-sm text-muted hover:text-ink">
                <span className="hidden lg:inline">Sign out</span>
                <span className="lg:hidden" aria-label="Sign out">
                  ⎋
                </span>
              </button>
            </form>
          </div>
        )}
      </aside>

      {/* Mobile top bar: plan and sign out */}
      {me && (
        <div className="flex items-center justify-between bg-surface px-4 py-2 md:hidden">
          <Link href="/" className="flex items-center gap-2 font-display text-lg font-extrabold">
            <Bubble letter="E" state="on" size="2rem" className="[--c:var(--hi)] [--on-c:#10233f]" />
            ExamPrep AI
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <Link href="/pricing" className="font-semibold text-brand">
              {me.pro ? "Pro" : `${me.left} AI left`}
            </Link>
            <form action={signOutAction}>
              <button type="submit" className="text-muted">
                Sign out
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Mobile bottom bar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t-2 border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden" aria-label="Main">
        {LINKS.map((l) => {
          const on = active(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              aria-current={on ? "page" : undefined}
              aria-label={l.label}
              className={cx("relative flex flex-1 flex-col items-center gap-0.5 pb-1.5 pt-1.5 text-xs", on ? "font-bold text-ink" : "font-medium text-muted")}
            >
              <span className={cx("grid h-8 w-11 place-items-center rounded-full transition-colors", on && "bg-omr text-brand-fg")}>
                <Icon d={l.icon} />
              </span>
              <span>{"short" in l ? l.short : l.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
