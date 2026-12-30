import type { Metadata } from "next";
import { UpgradeButtons } from "@/components/upgrade-buttons";
import { PageHeader, fmtDate } from "@/components/ui";
import { aiStatus } from "@/lib/accounts";
import { hasApiKey } from "@/lib/ai";
import { FREE_AI_PER_MONTH, PRICES, PRO_AI_PER_MONTH } from "@/lib/plans";
import { razorpayConfigured } from "@/lib/razorpay";
import { scoped } from "@/lib/user";

export const metadata: Metadata = { title: "Pricing" };
export const dynamic = "force-dynamic";

const FREE = ["Practice, timed tests, study mode and performance tracking", "Built-in lessons from basics to advanced", "PDF upload with the basic question parser", `${FREE_AI_PER_MONTH} AI uses every month to try everything below`];
const PRO = [
  "AI reads your PDFs, sorts every question by subject, topic and difficulty, and reads scanned papers",
  "AI lessons for every chapter, step by step",
  "Guru, your AI mentor, for doubts and study plans",
  "Web agent that finds previous-year questions",
  "Generate more questions from your own PDFs",
  `${PRO_AI_PER_MONTH.toLocaleString("en-IN")} AI uses every month`,
];

export default scoped(function PricingPage(_props: unknown, user) {
  const st = aiStatus(user);
  const proUntil = user.proUntil && new Date(user.proUntil).getTime() > Date.now() ? user.proUntil : null;
  const yearlySaving = Math.round((1 - PRICES.yearly.rupees / (PRICES.monthly.rupees * 12)) * 100);
  const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

  return (
    <>
      <PageHeader
        title={st.pro ? "You are on Pro" : "Unlock the AI tools"}
        subtitle={
          st.pro
            ? proUntil
              ? `Pro is active until ${fmtDate(proUntil)}. Renew any time to add more days.`
              : "Pro is active on this account."
            : "Practice and study are free. Pro adds the AI that reads your PDFs, teaches lessons and answers your doubts."
        }
      />

      <section className="mb-12" aria-label="AI uses this month">
        <h2 className="mb-3 text-xl font-bold">AI uses this month</h2>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {st.limit <= 30 ? (
            <ol className="flex gap-1.5" aria-label={`${st.used} of ${st.limit} used`}>
              {Array.from({ length: st.limit }, (_, i) => (
                <li key={i} className="bubble [--c:var(--omr)] [--s:2.5rem]" data-state={i < st.used ? "on" : undefined} />
              ))}
            </ol>
          ) : (
            <div className="h-2 w-56 overflow-hidden rounded-full bg-surface-2" role="img" aria-label={`${st.used} of ${st.limit} used`}>
              <div className="h-full rounded-full bg-fill" style={{ width: `${Math.min(100, (st.used / st.limit) * 100)}%` }} />
            </div>
          )}
          <p className="text-sm text-muted">
            <span className="font-semibold text-ink tabular-nums">{st.left}</span> of {st.limit} left. Resets on the 1st. Each PDF, lesson, chat message, web search or question set uses one.
          </p>
        </div>
        {!hasApiKey() && <p className="mt-3 text-sm text-warn">AI is switched off on this server, so nothing will be used until an AI key is added.</p>}
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section className="rounded-2xl bg-surface p-6 sm:p-8">
          <h2 className="text-2xl font-bold">Free</h2>
          <p className="mt-1 font-display text-5xl font-extrabold tabular-nums">{rupees(0)}</p>
          <ul className="mt-5 space-y-2.5 text-base">
            {FREE.map((f) => (
              <li key={f} className="flex gap-3">
                <span className="dot mt-1.5 shrink-0" aria-hidden />
                {f}
              </li>
            ))}
          </ul>
          {!st.pro && <p className="mt-6 text-sm font-semibold text-muted">Your current plan</p>}
        </section>

        <section className="rounded-2xl border-2 border-brand bg-surface p-6 sm:p-8">
          <h2 className="text-2xl font-bold">Pro</h2>
          <p className="mt-1 font-display text-5xl font-extrabold tabular-nums">
            {rupees(PRICES.monthly.rupees)}
            <span className="text-base font-medium text-muted"> a month</span>
          </p>
          <p className="mt-0.5 text-sm text-muted">
            or {rupees(PRICES.yearly.rupees)} a year{yearlySaving > 0 ? `, which saves ${yearlySaving}%` : ""}
          </p>
          <ul className="mt-5 space-y-2.5 text-base">
            {PRO.map((f) => (
              <li key={f} className="flex gap-3">
                <span className="dot mt-1.5 shrink-0" data-on="true" aria-hidden />
                {f}
              </li>
            ))}
          </ul>
          <div className="mt-7">
            {razorpayConfigured() ? (
              <UpgradeButtons
                name={user.name}
                email={user.email}
                renew={st.pro}
                options={[
                  { id: "monthly", label: `${st.pro ? "Add" : "Get"} 1 month for ${rupees(PRICES.monthly.rupees)}` },
                  { id: "yearly", label: `${st.pro ? "Add" : "Get"} 1 year for ${rupees(PRICES.yearly.rupees)}` },
                ]}
              />
            ) : (
              <p className="rounded-lg border border-warn/40 bg-warn-soft px-4 py-3 text-sm" role="status">
                Payments are not switched on yet. The site owner needs to add the Razorpay keys to <code>.env.local</code>.
              </p>
            )}
            <p className="mt-3 text-xs text-muted">Pay once with UPI, card or netbanking. It does not renew by itself, so there is nothing to cancel.</p>
          </div>
        </section>
      </div>
    </>
  );
});
