import Link from "next/link";
import type { ReactNode } from "react";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export const btn = {
  base: "inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition active:translate-y-px disabled:opacity-50 disabled:cursor-not-allowed",
  primary: "bg-brand text-brand-fg hover:brightness-110",
  secondary: "border border-line bg-surface hover:bg-surface-2 text-ink",
  ghost: "text-muted hover:bg-surface-2 hover:text-ink",
  danger: "border border-bad/40 text-bad hover:bg-bad-soft",
};
export const button = (v: keyof Omit<typeof btn, "base"> = "primary", extra = "") => cx(btn.base, btn[v], extra);

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cx("rounded-xl border border-line bg-surface p-5", className)}>{children}</section>;
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
      <div>
        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-[15px] text-muted">{subtitle}</p>}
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
  return <span className={cx("inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold", tones[tone])}>{children}</span>;
}

export function difficultyTone(d: string): "good" | "warn" | "bad" {
  return d === "basic" ? "good" : d === "advanced" ? "bad" : "warn";
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="border-l-2 border-line py-0.5 pl-4">
      <div className="text-sm text-muted">{label}</div>
      <div className="mt-0.5 text-3xl font-bold tabular-nums leading-none">{value}</div>
      {hint && <div className="mt-1.5 text-xs text-muted">{hint}</div>}
    </div>
  );
}

export function Empty({ title, body, href, cta }: { title: string; body: string; href?: string; cta?: string }) {
  return (
    <div className="rounded-xl border border-dashed border-line bg-surface p-10 text-left sm:p-12">
      <div className="mb-4 flex gap-1.5" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="bubble !h-6 !w-6" data-state={i === 1 ? "on" : undefined} />
        ))}
      </div>
      <h3 className="text-xl font-bold">{title}</h3>
      <p className="mt-1.5 max-w-md text-[15px] text-muted">{body}</p>
      {href && cta && (
        <Link href={href} className={button("primary", "mt-4")}>
          {cta}
        </Link>
      )}
    </div>
  );
}

export function accuracyColor(a: number) {
  return a >= 75 ? "bg-good" : a >= 50 ? "bg-warn" : "bg-bad";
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
            <div className="h-2 overflow-hidden rounded-full bg-surface-2" role="img" aria-label={`${r.key}: ${r.accuracy}% accuracy`}>
              <div className={cx("h-full rounded-full", accuracyColor(r.accuracy))} style={{ width: `${Math.max(r.accuracy, 2)}%` }} />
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
                <div className="bg-bad/70" style={{ height: `${(wrongH / (h || 1)) * 100}%` }} />
                <div className="flex-1 bg-good" />
              </div>
              {!d.attempted && <div className="h-0.5 w-full rounded bg-line" />}
            </div>
          );
        })}
      </div>
      <div className="mt-1.5 flex gap-1.5 text-[10px] text-muted">
        {data.map((d, i) => (
          <span key={d.date} className="flex-1 text-center">
            {i % 2 === 0 ? d.date.slice(8) : ""}
          </span>
        ))}
      </div>
      <div className="mt-2 flex gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5"><i className="inline-block h-2 w-2 rounded-sm bg-good" /> Correct</span>
        <span className="flex items-center gap-1.5"><i className="inline-block h-2 w-2 rounded-sm bg-bad/70" /> Wrong</span>
      </div>
    </div>
  );
}

export const fmtTime = (s: number) => (s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`);
export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

/** Last N days as an OMR row: a filled bubble for every day with practice. */
export function BubbleRow({ data }: { data: { date: string; attempted: number; correct: number }[] }) {
  return (
    <div>
      <ol className="flex flex-wrap gap-x-2 gap-y-3" aria-label="Practice days, oldest to newest">
        {data.map((d, i) => {
          const acc = d.attempted ? Math.round((d.correct / d.attempted) * 100) : 0;
          return (
            <li key={d.date} className="flex flex-col items-center gap-1" title={d.attempted ? `${d.date}: ${d.correct} of ${d.attempted} correct` : `${d.date}: no practice`}>
              <span
                className="bubble fill-in !h-7 !w-7 sm:!h-8 sm:!w-8"
                style={{ "--i": i, ...(d.attempted ? { background: "var(--omr)", borderColor: "var(--omr)" } : {}) } as React.CSSProperties}
                aria-label={d.attempted ? `${d.date}: ${acc}% correct` : `${d.date}: no practice`}
              />
              <span className="text-[10px] tabular-nums text-muted">{d.date.slice(8)}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
