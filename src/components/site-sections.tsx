import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, type IconName } from "./icon";
import { StartSession } from "./start-session";
import { cx } from "./ui";

/** The big blocks of the home page. Visitors and signed-in people see the same ones with different content. */

/* eslint-disable @next/next/no-img-element */
export const heroButton = {
  primary: "press inline-flex min-h-13 items-center justify-center gap-3 rounded-full bg-fill px-7 text-lg font-semibold text-white shadow-[0_0_28px_rgba(27,102,255,.5)] hover:brightness-110",
  outline: "press inline-flex min-h-13 items-center justify-center gap-3 rounded-full border border-[#b9c6ee] px-7 text-lg font-semibold hover:bg-white/10",
};

const ART = {
  home: { wide: "/art/hero-wide.webp", small: "/art/hero-small.webp", alt: "A student with a backpack looking at Parliament under the Indian flag", w: 1188, h: 772 },
  mock: { wide: "/art/mock.webp", small: "/art/mock-small.webp", alt: "Parliament under the Indian flag", w: 876, h: 675 },
  about: { wide: "/art/about.webp", small: "/art/about.webp", alt: "Students walking towards Parliament beside a large gold trophy", w: 1504, h: 606 },
} as const;

const Badge = ({ children }: { children: ReactNode }) => (
  <p className="inline-flex items-center gap-2.5 rounded-full border border-[#3f7f9d] bg-[#0b2447]/80 px-4 py-1.5 text-[15px] font-medium">
    <Icon name="bolt" size={18} className="text-hi [&_path]:fill-current" /> {children}
  </p>
);
const Stroke = ({ className }: { className: string }) => (
  <svg viewBox="0 0 300 16" className={cx("absolute left-0 text-hi", className)} fill="none" aria-hidden>
    <path d="M3 13C70 4 170 2 297 5" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
  </svg>
);

/** `points` are drawn as a card over the picture, on wide screens. */
export function Hero({ badge, title = ["Prepare Smarter.", "Score Higher."], text, art = "home", points, children }: { badge: ReactNode; title?: [string, string]; text: string; art?: keyof typeof ART; points?: string[]; children: ReactNode }) {
  const a = ART[art];
  const home = art === "home";
  return (
    <section className="relative isolate overflow-hidden">
      <div className={cx("wrap relative z-10 flex flex-col justify-center pb-8 pt-9 lg:py-10", home ? "lg:min-h-[max(27rem,26.5vw)]" : "lg:min-h-[max(24rem,22vw)]")}>
        <div className={home ? "lg:w-[52%] xl:w-[45%]" : "lg:w-[54%]"}>
          <Badge>{badge}</Badge>
          <h1 className="hero-type mt-4">
            <span className="block">{title[0]}</span>
            <span className="relative inline-block text-hi">
              {title[1]}
              <Stroke className="-bottom-3 w-3/5" />
            </span>
          </h1>
          <p className={cx("mt-7 max-w-[37rem] text-pretty text-lg leading-relaxed text-[#dfe7fb] xl:text-xl", home && "xl:max-w-[34vw]")}>{text}</p>
          <div className="mt-7 flex flex-wrap gap-4">{children}</div>
        </div>
      </div>
      <div className={cx("hero-art -mt-6 lg:absolute lg:right-0 lg:top-0 lg:mt-0", home ? "lg:h-full lg:w-[52%] xl:w-[63%]" : "lg:w-[50%] xl:w-[48%]")}>
        <picture>
          <source media="(min-width: 1280px)" srcSet={a.wide} />
          <img src={a.small} alt={a.alt} width={a.w} height={a.h} fetchPriority="high" className={cx("w-full", home && "lg:h-full lg:object-cover")} />
        </picture>
        {points && (
          <ul className="absolute left-[11%] top-[21%] hidden h-[56%] w-[33%] flex-col justify-evenly rounded-2xl border border-[#5b9bff]/70 bg-[linear-gradient(150deg,#123a96f2,#0b2263f2_70%,#2a2a5af2)] px-[1.3vw] text-[clamp(.8rem,1vw,1.2rem)] font-medium xl:flex">
            {points.map((p) => (
              <li key={p} className="flex items-center gap-[.7vw]">
                <span className="grid size-[1.7vw] shrink-0 place-items-center rounded-full bg-[var(--good-fill)]">
                  <Icon name="check" size={16} />
                </span>
                {p}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/** The top of an inner page: a badge, a two-colour title and controls on the right, over a faint Parliament. */
export function PageTop({ badge, title, text, children }: { badge: ReactNode; title: [string, string]; text: string; children?: ReactNode }) {
  return (
    <header className="relative isolate mb-7">
      <img src="/art/dome-wide.webp" alt="" width={899} height={344} className="no-print pointer-events-none absolute -right-10 -top-9 -z-10 hidden w-[36rem] opacity-70 [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent,black_35%),linear-gradient(to_bottom,black_45%,transparent)] md:block" />
      <Badge>{badge}</Badge>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div>
          <h1 className="text-4xl font-bold sm:text-5xl">
            {title[0]} <span className="text-hi">{title[1]}</span>
          </h1>
          <p className="mt-2 max-w-3xl text-lg text-muted">{text}</p>
        </div>
        {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
      </div>
    </header>
  );
}

export function SectionTitle({ id, title, sub }: { id: string; title: [string, string]; sub?: string }) {
  return (
    <div className="mb-7 text-center">
      <h2 id={id} className="flex items-center justify-center gap-5 text-3xl font-bold">
        <span className="hidden h-0.5 w-20 rounded bg-[linear-gradient(90deg,transparent,#3b82ff)] sm:block" aria-hidden />
        <span>
          {title[0]} <span className="text-hi">{title[1]}</span>
        </span>
        <span className="hidden h-0.5 w-20 rounded bg-[linear-gradient(270deg,transparent,#3b82ff)] sm:block" aria-hidden />
      </h2>
      {sub && <p className="mt-1 text-lg text-[#c3cff0]">{sub}</p>}
    </div>
  );
}

export interface Figure {
  icon: IconName;
  color: string;
  value: ReactNode;
  label: string;
}
export function StatStrip({ figures, label }: { figures: Figure[]; label: string }) {
  return (
    <section aria-label={label} className="wrap relative z-10 -mt-3 lg:-mt-1">
      <dl className="grid grid-cols-2 gap-y-6 rounded-3xl border border-[#2c4c98] bg-[linear-gradient(180deg,#10275f,#0a1a45)] px-3 py-5 shadow-[0_18px_50px_rgba(0,6,30,.5)] lg:grid-cols-4 lg:divide-x lg:divide-line">
        {figures.map((f) => (
          <div key={f.label} className="flex items-center gap-3 px-2 sm:justify-center sm:gap-5">
            <Icon name={f.icon} size={44} className={cx("shrink-0 max-sm:size-8", f.color)} />
            <div className="flex min-w-0 flex-col">
              <dt className="order-2 text-sm leading-snug text-[#c3cff0] sm:text-base">{f.label}</dt>
              <dd className="text-xl font-bold leading-tight sm:text-[1.7rem]">{f.value}</dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}

const TONES = {
  blue: ["border-[#2a5fd0] bg-[linear-gradient(135deg,#0c2c86,#081b52_70%)]", "badge-blue", "text-[#6ba7ff]"],
  violet: ["border-[#6a3fc0] bg-[linear-gradient(135deg,#3a1a86,#170f4c_75%)]", "badge-violet", "text-[#c08bff]"],
  green: ["border-[#1f8a6a] bg-[linear-gradient(135deg,#0b4a48,#082a3d_75%)]", "badge-green", "text-[#3fe0a4]"],
  orange: ["border-[#b5702a] bg-[linear-gradient(135deg,#4a2f2a,#1f1a38_75%)]", "badge-orange", "text-[#ffc53d]"],
  pink: ["border-[#7a3fd0] bg-[linear-gradient(135deg,#2c1670,#1d1058_75%)]", "gold", "text-[#c98bff]"],
} as const;

export type Feature = { title: string; body: string; action: string; icon: IconName; mark: IconName; tone: keyof typeof TONES } & ({ href: string } | { session: object });

export function Features({ title, sub, items }: { title: [string, string]; sub: string; items: Feature[] }) {
  return (
    <section id="features" aria-labelledby="features-title" className="wrap scroll-mt-24 pt-12">
      <SectionTitle id="features-title" title={title} sub={sub} />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6 xl:grid-cols-5 xl:gap-5">
        {items.map((f, i) => {
          const [card, badge, text] = TONES[f.tone];
          const go = cx("mt-auto inline-flex items-center gap-2 pt-4 text-left font-semibold after:absolute after:inset-0 after:rounded-3xl", text);
          const face = (
            <>
              {f.action} <Icon name="next" size={18} className="transition-transform group-hover:translate-x-1" />
            </>
          );
          return (
            <li key={f.title} className={cx("group relative flex min-h-52 flex-col items-start overflow-hidden rounded-3xl border p-6 transition hover:-translate-y-1 hover:brightness-125 focus-within:brightness-125 lg:col-span-2 xl:col-span-1", i > 2 && "lg:col-span-3 xl:col-span-1", card)}>
              <Icon name={f.mark} size={118} className={cx("pointer-events-none absolute -right-5 -top-3 opacity-15", text)} />
              <span className={cx("grid size-13 place-items-center rounded-2xl", badge)}>
                <Icon name={f.icon} size={29} />
              </span>
              <h3 className="mt-3 text-xl font-bold">{f.title}</h3>
              <p className="mt-1 leading-snug text-[#d3ddf7]">{f.body}</p>
              {"href" in f ? (
                <Link href={f.href} prefetch={false} className={go}>
                  {face}
                </Link>
              ) : (
                <StartSession session={f.session} className={go}>
                  {face}
                </StartSession>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Banner({ title, text, href, action }: { title: string; text: string; href: string; action: string }) {
  return (
    <section className="wrap py-10">
      <div className="relative isolate flex flex-col items-center gap-x-10 gap-y-4 overflow-hidden rounded-3xl border border-[#4a50d8] bg-[linear-gradient(100deg,#0b1f7a,#0a1c66_55%,#0d1f86)] px-6 py-5 text-center md:flex-row md:text-left lg:px-14">
        <img src="/art/city.webp" alt="" width={772} height={170} loading="lazy" className="absolute bottom-0 right-[18%] -z-10 hidden h-full w-auto [mask-image:linear-gradient(to_right,transparent,black_25%,black_75%,transparent)] lg:block" />
        <img src="/art/cup.webp" alt="" width={400} height={392} loading="lazy" className="w-28 shrink-0" />
        <div className="flex-1">
          <h2 className="text-2xl font-bold">{title}</h2>
          <p className="mt-1 text-lg text-[#d3ddf7]">{text}</p>
        </div>
        <Link href={href} className="gold press inline-flex min-h-13 items-center gap-3 rounded-full px-7 text-lg font-bold hover:brightness-105">
          {action} <Icon name="next" />
        </Link>
      </div>
    </section>
  );
}
