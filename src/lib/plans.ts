/** Plans and prices. Prices are in rupees and can be changed from .env.local without touching code. */
const num = (v: string | undefined, d: number) => (v && Number.isFinite(Number(v)) && Number(v) >= 0 ? Number(v) : d);

export const FREE_AI_PER_MONTH = num(process.env.FREE_AI_CREDITS, 5);
export const PRO_AI_PER_MONTH = num(process.env.PRO_AI_CREDITS, 1500);

/** AI uses a day for the whole site, so many free accounts together cannot run up the bill. */
export const SITE_AI_PER_DAY = num(process.env.SITE_AI_PER_DAY, 1000);

export const PRICES = {
  monthly: { label: "Monthly", rupees: num(process.env.PRO_PRICE_MONTHLY_INR, 199), days: 30 },
  yearly: { label: "Yearly", rupees: num(process.env.PRO_PRICE_YEARLY_INR, 1499), days: 365 },
} as const;
export type PriceId = keyof typeof PRICES;

export class PlanLimitError extends Error {
  readonly code = "PLAN_LIMIT";
  constructor(
    public pro: boolean,
    public limit: number,
  ) {
    super(
      pro
        ? `You have used all ${limit} AI uses for this month on Pro. They reset on the 1st.`
        : `You have used your ${limit} free AI ${limit === 1 ? "use" : "uses"} this month. Upgrade to Pro on the Pricing page to keep using AI.`,
    );
  }
}
