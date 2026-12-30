import Link from "next/link";
import type { ReactNode } from "react";
import { Bubble } from "./bubble";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export const btn = {
  base: "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2 text-center text-[15px] font-bold leading-6 transition disabled:opacity-50 disabled:cursor-not-allowed",
  primary: "press bg-fill text-brand-fg hover:brightness-110",
  secondary: "press border border-line bg-surface text-ink hover:bg-surface-2",
  ghost: "text-muted hover:bg-surface-2 hover:text-ink",
  danger: "border-2 border-bad/40 text-bad hover:bg-bad-soft",
};
export const button = (v: keyof Omit<typeof btn, "base"> = "primary", extra = "") => cx(btn.base, btn[v], extra);

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cx("rounded-2xl bg-surface p-5 sm:p-6", className)}>{children}</section>;
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <header className="relative mb-7 flex flex-wrap items-center justify-between gap-4 border-b border-line/70 pb-6 pt-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/art/dome.webp" alt="" width={466} height={420} className="pointer-events-none absolute -right-2 bottom-0 -z-10 h-32 w-auto opacity-50 sm:h-40" />
      <div className="max-w-[78%] border-l-4 border-hi pl-4">
        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-[17px] leading-snug text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "brand" | "good" | "bad" | "warn" }) {
  const tones = {
    neutral: "bg-surface-2 text-muted",
    brand: "bg-brand-soft text-brand",
    good: "bg-good-soft text-good",
    bad: "bg-bad-soft text-bad",
    warn: "bg-warn-soft text-warn",
  };
  return <span className={cx("inline-flex items-center rounded-full px-2.5 py-0.5 text-[13px] font-semibold leading-5", tones[tone])}>{children}</span>;
}

export function difficultyTone(d: string): "good" | "warn" | "bad" {
  return d === "basic" ? "good" : d === "advanced" ? "bad" : "warn";
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div>
      <div className="text-[15px] text-muted">{label}</div>
      <div className="font-display text-4xl font-extrabold tabular-nums leading-tight">{value}</div>
      {hint && <div className="text-sm leading-snug text-muted">{hint}</div>}
    </div>
  );
}

export function Empty({ title, body, href, cta }: { title: string; body: string; href?: string; cta?: string }) {
  return (
    <div className="rounded-2xl bg-surface p-8 text-left sm:p-10">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/art/target.webp" alt="" width={72} height={72} className="mb-4" />
      <h2 className="text-2xl font-bold">{title}</h2>
      <p className="mt-1.5 max-w-md text-base text-muted">{body}</p>
      {href && cta && (
        <Link href={href} className={button("primary", "mt-4")}>
          {cta}
        </Link>
      )}
    </div>
  );
}

export function accuracyColor(a: number) {
  return a >= 75 ? "bg-[var(--good-fill)]" : a >= 50 ? "bg-hi" : "bg-[var(--bad-fill)]";
}

/** Horizontal accuracy bar list. */
export function BarList({
  rows,
  emptyText = "No data yet",
  href,
}: {
  rows: { key: string; accuracy: number; attempted: number; sub?: string }[];
  emptyText?: string;
  href?: (key: string) => string;
}) {
  if (!rows.length) return <p className="text-sm text-muted">{emptyText}</p>;
  return (
    <ul className="space-y-3">
      {rows.map((r) => {
        const inner = (
          <>
            <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
              <span className="truncate font-medium">
                {r.key}
                {r.sub && <span className="ml-2 text-xs font-normal text-muted">{r.sub}</span>}
              </span>
              <span className="shrink-0 tabular-nums text-muted">
                {r.accuracy}% <span className="text-xs">of {r.attempted} attempted</span>
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-surface-2" role="img" aria-label={`${r.key}: ${r.accuracy}% accuracy`}>
              <div className={cx("grow-x h-full rounded-full", accuracyColor(r.accuracy))} style={{ width: `${Math.max(r.accuracy, 2)}%` }} />
            </div>
          </>
        );
        return (
          <li key={r.key}>
            {href ? (
              <Link href={href(r.key)} className="block rounded-lg hover:opacity-80">
                {inner}
              </Link>
            ) : (
              inner
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** 14-day activity chart: bars = questions attempted, line shading = accuracy. */
export function DailyChart({ data }: { data: { date: string; attempted: number; correct: number }[] }) {
  const max = Math.max(5, ...data.map((d) => d.attempted));
  return (
    <div>
      <div className="flex h-36 items-end gap-1.5" role="img" aria-label="Questions attempted per day, last 14 days">
        {data.map((d) => {
          const h = (d.attempted / max) * 100;
          const wrongH = ((d.attempted - d.correct) / max) * 100;
          return (
            <div key={d.date} className="group relative flex h-full flex-1 flex-col justify-end" title={`${d.date}: ${d.correct}/${d.attempted} correct`}>
              <div className="flex w-full flex-col justify-end overflow-hidden rounded-t" style={{ height: `${h}%`, minHeight: d.attempted ? 3 : 0 }}>
                <div className="bg-[var(--bad-fill)]" style={{ height: `${(wrongH / (h || 1)) * 100}%` }} />
                <div className="flex-1 bg-[var(--good-fill)]" />
              </div>
              {!d.attempted && <div className="h-0.5 w-full rounded bg-line" />}
            </div>
          );
        })}
      </div>
      <div className="mt-1.5 flex gap-1.5 text-xs text-muted">
        {data.map((d, i) => (
          <span key={d.date} className="flex-1 text-center">
            {i % 2 === 0 ? d.date.slice(8) : ""}
          </span>
        ))}
      </div>
      <div className="mt-2 flex gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5"><i className="inline-block h-2 w-2 rounded-full bg-[var(--good-fill)]" /> Correct</span>
        <span className="flex items-center gap-1.5"><i className="inline-block h-2 w-2 rounded-full bg-[var(--bad-fill)]" /> Wrong</span>
      </div>
    </div>
  );
}

export const fmtTime = (s: number) => (s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`);
export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

/** Last N days as an row of circles, filled for every day with practice. */
export function BubbleRow({ data }: { data: { date: string; attempted: number; correct: number }[] }) {
  return (
    <div>
      <ol className="flex flex-wrap gap-x-2 gap-y-3" aria-label="Practice days, oldest to newest">
        {data.map((d, i) => {
          const acc = d.attempted ? Math.round((d.correct / d.attempted) * 100) : 0;
          return (
            <li key={d.date} className="flex flex-col items-center gap-1" title={d.attempted ? `${d.date}: ${d.correct} of ${d.attempted} correct` : `${d.date}: no practice`}>
              <Bubble state={d.attempted ? "on" : undefined} i={i} size="2.75rem" />
              <span className="sr-only">{d.attempted ? `${acc}% correct` : "no practice"}</span>
              <span className="text-[13px] tabular-nums text-muted">{d.date.slice(8)}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
