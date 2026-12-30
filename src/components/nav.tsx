"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BRAND, TAGLINE } from "@/lib/brand";
import { Icon, type IconName } from "./icon";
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

/** `also` lists pages that live under a link; on a phone, `phone` adds the ones that have no button of their own. */
const LINKS: { href: string; label: string; icon: IconName; also?: string[]; phone?: string[] | false }[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/practice", label: "Practice", icon: "practice" },
  { href: "/mock", label: "Tests", icon: "tests" },
  { href: "/current-affairs", label: "News", icon: "news" },
  { href: "/learn", label: "Learn", icon: "learn", phone: false },
  { href: "/library", label: "Questions", icon: "questions", also: ["/upload", "/study", "/pyq"], phone: false },
  { href: "/profile", label: "Profile", icon: "person", also: ["/pricing", "/performance", "/admin"], phone: ["/learn", "/library", "/upload", "/study", "/pyq"] },
];

export function Logo({ compact }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/art/trophy.webp" alt="" width={50} height={44} className="w-11 shrink-0" />
      <span className={compact ? "hidden lg:block" : "block"}>
        <span className="block whitespace-nowrap text-xl font-bold leading-tight">
          {BRAND[0]} <span className="text-hi">{BRAND[1]}</span>
        </span>
        <span className="block whitespace-nowrap text-xs text-muted">{TAGLINE}</span>
      </span>
    </span>
  );
}

/** A profile picture, or the first letter of the name. */
export function Avatar({ me, size }: { me: Pick<Me, "name" | "image">; size: number }) {
  return me.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={me.image} alt="" width={size} height={size} referrerPolicy="no-referrer" className="shrink-0 rounded-full" />
  ) : (
    <span className="grid shrink-0 place-items-center rounded-full bg-brand-soft font-bold" style={{ width: size, height: size, fontSize: size * 0.42 }}>
      {me.name.slice(0, 1).toUpperCase()}
    </span>
  );
}

export function Nav({ me }: { me: Me | null }) {
  const path = usePathname();
  const under = (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`));
  const on = (l: (typeof LINKS)[number], phone = false) => [l.href, ...(l.also ?? []), ...(phone && l.phone ? l.phone : [])].some(under);
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-20 flex-col overflow-y-auto border-r border-line/70 bg-[#07153a]/90 px-3 py-6 md:flex lg:w-60 lg:px-4">
        <Link href="/" className="mb-8 px-1" aria-label="Home">
          <Logo compact />
        </Link>
        <nav className="flex flex-1 flex-col gap-1.5" aria-label="Main">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={on(l) ? "page" : undefined}
              title={l.label}
              className={cx("flex min-h-12 items-center justify-center gap-3.5 rounded-2xl px-4 text-base transition-colors lg:justify-start", l.href === "/profile" && "mt-auto", on(l) ? "bg-fill font-bold text-white" : "font-medium text-muted hover:bg-surface-2 hover:text-ink")}
            >
              {l.href === "/profile" && me ? <Avatar me={me} size={26} /> : <Icon name={l.icon} />}
              <span className="hidden lg:inline">{l.label}</span>
              <span className="sr-only lg:hidden">{l.label}</span>
            </Link>
          ))}
        </nav>
      </aside>

      {/* Home has the logo in its own picture. */}
      {path !== "/" && (
        <Link href="/" className="block px-4 pt-4 md:hidden" aria-label="Home">
          <Logo />
        </Link>
      )}

      <nav className="fixed inset-x-0 bottom-0 z-30 flex gap-1 border-t border-line/70 bg-[#07153a] px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 md:hidden" aria-label="Main">
        {LINKS.filter((l) => l.phone !== false).map((l) => (
          <Link key={l.href} href={l.href} aria-current={on(l, true) ? "page" : undefined} className={cx("flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl text-[13px]", on(l, true) ? "bg-fill font-bold text-white" : "font-medium text-muted")}>
            <Icon name={l.icon} size={24} />
            {l.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
