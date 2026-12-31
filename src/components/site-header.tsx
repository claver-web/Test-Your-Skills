"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BRAND } from "@/lib/brand";
import { Icon } from "./icon";
import { cx } from "./ui";

export interface Me {
  name: string;
  image: string | null;
}

/** `also` lists the pages that live under a link. */
type Item = { href: string; label: string; also?: string[] };
const MAIN: Item[] = [
  { href: "/", label: "Home", also: ["/welcome"] },
  { href: "/practice", label: "Practice", also: ["/session"] },
  { href: "/mock", label: "Mock Tests" },
  { href: "/current-affairs", label: "Current Affairs" },
  { href: "/performance", label: "Analytics" },
];
const MEMBER: Item[] = [...MAIN, { href: "/learn", label: "Learn" }, { href: "/library", label: "Questions", also: ["/upload", "/study", "/pyq"] }];
const VISITOR: Item[] = [...MAIN, { href: "/about", label: "About" }];

export function Logo({ tagline }: { tagline?: string }) {
  return (
    <span className="flex items-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/art/logo.webp" alt="" width={225} height={159} className="w-14 shrink-0" />
      <span>
        <span className="block whitespace-nowrap text-2xl font-bold leading-tight">
          {BRAND[0]} <span className="text-hi">{BRAND[1]}</span>
        </span>
        {tagline && <span className="block whitespace-nowrap text-sm text-muted">{tagline}</span>}
      </span>
    </span>
  );
}

/** A profile picture, or the first letter of the name. */
export function Avatar({ me, size }: { me: Me; size: number }) {
  return me.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={me.image} alt="" width={size} height={size} referrerPolicy="no-referrer" className="shrink-0 rounded-full" />
  ) : (
    <span className="grid shrink-0 place-items-center rounded-full bg-brand-soft font-bold" style={{ width: size, height: size, fontSize: size * 0.42 }}>
      {me.name.slice(0, 1).toUpperCase()}
    </span>
  );
}

/**
 * The bar at the top of every page. `me` is null for a visitor and undefined while we are still finding out,
 * so a signed-in person never sees "Sign in" flash by.
 */
export function SiteHeader({ me }: { me: Me | null | undefined }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const under = (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`));
  const links = me === null ? VISITOR : MEMBER;

  const link = (l: Item, wide?: boolean) => {
    const on = [l.href, ...(l.also ?? [])].some(under);
    return (
      <Link key={l.href} href={l.href} prefetch={me ? undefined : false} aria-current={on ? "page" : undefined} onClick={() => setOpen(false)} className={cx("whitespace-nowrap rounded-xl font-medium transition-colors", wide ? "px-4 py-3 text-lg" : "px-3 py-2 text-[15px] xl:px-4 xl:text-base", on ? "bg-fill text-white shadow-[0_0_22px_rgba(27,102,255,.45)]" : "text-[#dfe7fb] hover:bg-surface-2")}>
        {l.label}
      </Link>
    );
  };
  const account = me ? (
    <Link href="/profile" aria-label="My profile" aria-current={under("/profile") ? "page" : undefined} onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-full border border-line bg-surface py-1 pl-1 pr-4 font-semibold hover:bg-surface-2">
      <Avatar me={me} size={36} />
      <span className="max-w-28 truncate">{me.name.split(" ")[0]}</span>
    </Link>
  ) : me === null ? (
    <Link href="/signin" onClick={() => setOpen(false)} className="press inline-flex items-center gap-2 rounded-full bg-fill px-5 py-2 font-semibold text-white shadow-[0_0_22px_rgba(27,102,255,.45)] hover:brightness-110">
      Sign In <Icon name="next" size={18} />
    </Link>
  ) : (
    <span className="h-11 w-28" aria-hidden />
  );

  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-[#030c26]/90 backdrop-blur-md">
      <div className="wrap flex min-h-[4.5rem] items-center gap-4">
        <Link href="/" aria-label={`${BRAND.join(" ")} home`}>
          <Logo />
        </Link>
        <nav aria-label="Main" className="mx-auto hidden items-center gap-1 lg:flex xl:gap-2">
          {links.map((l) => link(l))}
        </nav>
        <div className="ml-auto hidden sm:block lg:ml-0">{account}</div>
        <button type="button" aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)} className="ml-auto grid size-11 place-items-center rounded-xl border border-line bg-surface sm:ml-0 lg:hidden">
          <Icon name={open ? "close" : "menu"} size={24} />
        </button>
      </div>
      {open && (
        <nav id="menu" aria-label="Main" className="wrap flex flex-col gap-1 border-t border-line/60 py-4 lg:hidden">
          {links.map((l) => link(l, true))}
          <div className="mt-3 flex sm:hidden">{account}</div>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  const links = [
    ["/about", "About"],
    ["/privacy", "Privacy Policy"],
    ["/terms", "Terms of Service"],
    ["/about#contact", "Contact Us"],
  ];
  return (
    <footer className="mt-auto border-t border-line/60 bg-[#030c26]">
      <div className="wrap flex flex-col items-center justify-between gap-6 py-7 text-center lg:flex-row lg:text-left">
        <Logo tagline="Dream • Prepare • Achieve" />
        <nav aria-label="Footer" className="flex flex-wrap justify-center divide-x divide-line">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="px-4 text-[#dfe7fb] hover:text-white hover:underline">
              {label}
            </Link>
          ))}
        </nav>
        <p className="max-w-sm text-sm text-muted">An independent study site. It is not connected to any government body.</p>
      </div>
    </footer>
  );
}
