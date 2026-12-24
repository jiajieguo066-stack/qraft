export const PAID_PLANS = ["pro", "business", "premium"] as const;
export type PaidPlan = "pro" | "business";
export type PlanId = "free" | PaidPlan | "premium";
export type BillingInterval = "month" | "year";

export function isPaidPlan(plan: string | null | undefined): boolean {
  return plan === "pro" || plan === "business" || plan === "premium";
}

export function normalizePlan(plan: string | null | undefined): PlanId {
  if (plan === "business") return "business";
  if (plan === "pro" || plan === "premium") return "pro";
  return "free";
}

export type CheckoutKind =
  | "pro_month"
  | "pro_year"
  | "business_month"
  | "business_year"
  | "premium_month"
  | "premium_year"
  | "credits";

export function parseCheckoutKind(kind: string): {
  plan: PaidPlan | null;
  interval: BillingInterval | null;
  credits: boolean;
} {
  if (kind === "credits") return { plan: null, interval: null, credits: true };
  if (kind === "business_year") return { plan: "business", interval: "year", credits: false };
  if (kind === "business_month") return { plan: "business", interval: "month", credits: false };
  if (kind === "pro_year" || kind === "premium_year") return { plan: "pro", interval: "year", credits: false };
  if (kind === "pro_month" || kind === "premium_month") return { plan: "pro", interval: "month", credits: false };
  throw new Error("Unknown checkout kind");
}

export function stripePriceEnvKey(plan: PaidPlan, interval: BillingInterval): string {
  const planKey = plan === "business" ? "BUSINESS" : "PRO";
  const intervalKey = interval === "year" ? "YEARLY" : "MONTHLY";
  return `STRIPE_PRICE_${planKey}_${intervalKey}`;
}

export function stripePriceId(plan: PaidPlan, interval: BillingInterval): string | undefined {
  return process.env[stripePriceEnvKey(plan, interval)] || undefined;
}
