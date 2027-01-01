import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { BOARD_ICON, Icon, type IconName } from "@/components/icon";
import { PublicHeader } from "@/components/public-header";
import { SiteFooter } from "@/components/site-header";
import { Hero, SectionTitle, StatStrip, heroButton } from "@/components/site-sections";
import { cx } from "@/components/ui";
import { BRAND_NAME } from "@/lib/brand";
import { BOARDS, EXAMS } from "@/lib/exams";
import { questionCount } from "@/lib/figures";

/** Made again at most once an hour, for the question count. */
export const revalidate = 3600;
export const metadata = { title: "About", description: `What ${BRAND_NAME} is, the exams it covers, and how to write to us.` };

const PILLARS: { title: string; body: string; action: string; href: string; icon: IconName; look: string; ink: string }[] = [
  { title: "Real Questions", body: "Most questions come from past papers, and each one has its answer and an explanation.", action: "Start Practising", href: "/practice", icon: "shield", look: "border-[#3b82e8] bg-[linear-gradient(120deg,#0f3a86,#0b2458)]", ink: "text-brand" },
  { title: "Smart Analytics", body: "See your accuracy, your scores over time and the topics that cost you marks.", action: "Explore Analytics", href: "/performance", icon: "trend", look: "border-[#c79a2e] bg-[linear-gradient(120deg,#4a4028,#2a2838)]", ink: "text-hi" },
  { title: "Exam Focused", body: "Mock tests follow the sections, marks and time limits of the real papers.", action: "View Mock Tests", href: "/mock", icon: "target", look: "border-[#1f9a90] bg-[linear-gradient(120deg,#0c4a50,#0a2c40)]", ink: "text-[#5fe0d0]" },
];

export default async function About() {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />
      <main className="pb-14">
        <Hero art="about" badge="Made for India’s government exams" title={["Our Mission:", "Your Success"]} text="We help students prepare smarter, score higher and reach the government job they are working for, with free practice and clear feedback.">
          <Link href="/practice" prefetch={false} className={heroButton.primary}>
            Start Practising <Icon name="next" />
          </Link>
          <a href="#contact" className={heroButton.outline}>
            Write to Us
          </a>
        </Hero>
        <StatStrip
          label="In numbers"
          figures={[
            { icon: "questions", color: "text-[#3b82ff]", value: await questionCount(), label: "Practice Questions" },
            { icon: "trophy", color: "text-hi", value: EXAMS.length, label: "Exams Covered" },
            { icon: "bank", color: "text-[#3b82ff]", value: BOARDS.length, label: "Exam Boards" },
            { icon: "bolt", color: "text-hi", value: "Free", label: "To Practise" },
          ]}
        />

        <section aria-labelledby="pillars" className="wrap pt-12">
          <SectionTitle id="pillars" title={["Our Core", "Pillars"]} sub="What we work on, so you can work on your exam" />
          <ul className="grid gap-5 lg:grid-cols-3">
            {PILLARS.map((p) => (
              <li key={p.title} className={cx("relative flex gap-5 rounded-2xl border-2 p-6 transition hover:brightness-125", p.look)}>
                <span className={cx("grid size-16 shrink-0 place-items-center rounded-2xl border border-white/15 bg-white/10", p.ink)}>
                  <Icon name={p.icon} size={36} />
                </span>
                <div>
                  <h3 className="text-xl font-bold">{p.title}</h3>
                  <p className="mt-1 text-[#d3ddf7]">{p.body}</p>
                  <Link href={p.href} prefetch={false} className={cx("mt-2 inline-flex items-center gap-2 font-semibold after:absolute after:inset-0", p.ink)}>
                    {p.action} <Icon name="next" size={18} />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="exams" className="wrap pt-12">
          <SectionTitle id="exams" title={["Exams We", "Cover"]} sub="Mock tests and practice for these boards" />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
            {BOARDS.map((b) => (
              <li key={b} className="flex items-center gap-4 rounded-2xl bg-surface p-4">
                <Icon name={BOARD_ICON[b] ?? "list"} size={38} className="shrink-0 text-hi" />
                <div>
                  <h3 className="text-lg font-bold leading-tight">{b}</h3>
                  <p className="text-sm text-muted">
                    {EXAMS.filter((e) => e.board === b)
                      .map((e) => e.name.replace(`${b} `, ""))
                      .join(" • ")}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section id="contact" aria-labelledby="contact-title" className="wrap scroll-mt-20 pt-12">
          <SectionTitle id="contact-title" title={["Get in", "Touch"]} sub="A question, a mistake you found, or an idea? Tell us." />
          <div className="relative grid gap-7 overflow-hidden rounded-3xl border border-line bg-[linear-gradient(120deg,#13244f,#0c1b45)] p-6 lg:grid-cols-[1fr_2fr] lg:p-8">
            <div>
              <h3 className="text-xl font-bold">Write to Us</h3>
              <p className="mt-2 text-muted">Please include the question or page if something is wrong, so that we can find it. We use your email address only to answer you.</p>
            </div>
            <ContactForm exams={EXAMS.map((e) => e.name)} />
          </div>
          <p className="mx-auto mt-8 max-w-3xl text-center text-sm text-muted">{BRAND_NAME} is an independent study site. It is not connected to any government body or exam board. Some notes, explanations and questions are written by AI and can contain mistakes, so check important facts against an official source.</p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
