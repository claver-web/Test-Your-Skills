import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { Banner, Features, Hero, StatStrip, heroButton, type Feature } from "@/components/site-sections";
import { BRAND_NAME } from "@/lib/brand";
import { EXAMS } from "@/lib/exams";
import { questionCount } from "@/lib/figures";

/** The home page for visitors. proxy.ts shows it at "/" to anyone who is not signed in. */
export const revalidate = 3600;
export const metadata: Metadata = {
  title: { absolute: `${BRAND_NAME}: practice, mock tests and current affairs for government exams` },
  description: "Free MCQ practice from past papers, full mock tests and daily current affairs for SSC, Railway, UPSC, Banking, State PSC and Defence exams.",
  alternates: { canonical: "/" },
};

const FEATURES: Feature[] = [
  { title: "Smart Practice", body: "Topic-wise questions with detailed explanations", action: "Explore", icon: "target", mark: "target", tone: "blue", href: "/practice" },
  { title: "Mock Tests", body: "Exam-like tests with full analysis", action: "Start Test", icon: "tests", mark: "clock", tone: "violet", href: "/mock" },
  { title: "Current Affairs", body: "Latest news, notes and MCQs", action: "Read News", icon: "news", mark: "globe", tone: "green", href: "/current-affairs" },
  { title: "Track Progress", body: "See your performance and find weak topics", action: "View Analytics", icon: "chart", mark: "trend", tone: "orange", href: "/performance" },
  { title: "Fix My Mistakes", body: "Revise wrong answers and strengthen concepts", action: "Start Revision", icon: "star", mark: "history", tone: "pink", href: "/practice" },
];

export default async function Welcome() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader me={null} />
      <main>
        <Hero badge="Made for India’s government exams" text="Comprehensive study material, latest current affairs, mock tests and intelligent practice for all major government exams.">
          <Link href="/signin" className={heroButton.primary}>
            <Icon name="rocket" /> Start Preparing <Icon name="next" />
          </Link>
          <a href="#features" className={heroButton.outline}>
            <Icon name="play" /> See How It Works
          </a>
        </Hero>
        <StatStrip
          label="What you get"
          figures={[
            { icon: "questions", color: "text-[#3b82ff]", value: await questionCount(), label: "Practice Questions" },
            { icon: "trophy", color: "text-hi", value: `${EXAMS.length} Exams`, label: "With Full Mock Tests" },
            { icon: "learn", color: "text-[#3b82ff]", value: "Free", label: "To Practise" },
            { icon: "bolt", color: "text-hi", value: "All Major Exams", label: "SSC • Railway • UPSC • More" },
          ]}
        />
        <Features title={["Powerful", "Features"]} sub="Everything you need to ace your government exams" items={FEATURES} />
        <section aria-labelledby="exams" className="wrap pt-12 text-center">
          <h2 id="exams" className="text-3xl font-bold">
            Exams You Can <span className="text-hi">Prepare For</span>
          </h2>
          <ul className="mx-auto mt-6 flex max-w-5xl flex-wrap justify-center gap-3">
            {EXAMS.map((e) => (
              <li key={e.id} title={e.full} className="rounded-full border border-line bg-surface px-5 py-2 font-medium">
                {e.name}
              </li>
            ))}
          </ul>
        </section>
        <Banner title="Ready to start your preparation journey?" text={`Create a free account and start practising with ${BRAND_NAME}.`} href="/signin" action="Get Started Free" />
      </main>
      <SiteFooter />
    </div>
  );
}
