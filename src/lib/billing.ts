import Stripe from "stripe";
import { brand, convertFromUsd, type Currency } from "@/config/brand";
import { execute } from "./db";
import { parseCheckoutKind, stripePriceId, type BillingInterval, type PaidPlan } from "./plans";
import { applyPlanToOwner, type Workspace } from "./workspace";
import { trackServer } from "./analytics-server";

export function stripeEnabled() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export function isProductionRuntime() {
  return process.env.NODE_ENV === "production" || process.env.VERCEL === "1";
}

export function demoBillingAllowed() {
  return !isProductionRuntime();
}

export function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) return null;
  return new Stripe(process.env.STRIPE_SECRET_KEY);
}

export async function applyDemoPremium(workspaceId: string, interval: BillingInterval, plan: PaidPlan = "pro", userId?: string) {
  if (!demoBillingAllowed()) {
    throw new Error("Demo upgrades are disabled in production");
  }
  await execute("UPDATE workspaces SET plan = ?, billing_interval = ?, plan_status = 'active' WHERE id = ?", [plan, interval, workspaceId]);
  if (userId) {
    await applyPlanToOwner({ userId, workspaceId, plan, interval, status: "active" });
  }
}

export async function applyDemoCredits(workspaceId: string, credits: number) {
  if (!demoBillingAllowed()) {
    throw new Error("Demo credit top-ups are disabled in production");
  }
  await execute("UPDATE workspaces SET api_credits = api_credits + ? WHERE id = ?", [credits, workspaceId]);
}

export async function createCheckoutSession(opts: {
  workspace: Workspace;
  userId: string;
  affiliateId?: string | null;
  kind: string;
  credits?: number;
  currency: Currency;
  taxId?: string;
  origin: string;
}) {
  const stripe = getStripe();
  const currency = opts.currency.toLowerCase();
  const parsed = parseCheckoutKind(opts.kind);

  if (!stripe) {
    if (!demoBillingAllowed()) {
      const error = new Error("Stripe checkout is required in production");
      (error as Error & { status?: number }).status = 403;
      throw error;
    }
    if (parsed.credits) {
      await applyDemoCredits(opts.workspace.id, opts.credits || 0);
    } else {
      await applyDemoPremium(opts.workspace.id, parsed.interval || "month", parsed.plan || "pro", opts.userId);
    }
    if (opts.taxId) {
      await execute("UPDATE workspaces SET tax_id = ?, currency = ? WHERE id = ?", [opts.taxId, opts.currency, opts.workspace.id]);
    }
    return { demo: true, url: `${opts.origin}/app/billing?upgraded=1` };
  }

  const metadata = {
    workspaceId: opts.workspace.id,
    user_id: opts.userId,
    affiliate_id: opts.affiliateId || "",
    kind: opts.kind,
    plan: parsed.plan || "",
    billing_period: parsed.interval || "",
    credits: String(opts.credits || 0),
    taxId: opts.taxId || "",
    merchantOfRecordReady: "true",
    stripeTax: "automatic",
  };

  await trackServer("checkout_started", {
    plan: parsed.plan || "credits",
    billing_period: parsed.interval || "one_time",
    value: parsed.credits
      ? brand.pricing.apiPacks.find((p) => p.credits === opts.credits)?.usd || 0
      : parsed.plan === "business"
        ? parsed.interval === "year"
          ? brand.pricing.businessYearlyUsd
          : brand.pricing.businessMonthlyUsd
        : parsed.interval === "year"
          ? brand.pricing.proYearlyUsd
          : brand.pricing.proMonthlyUsd,
    currency: opts.currency,
    user_id: opts.userId,
    affiliate_id: opts.affiliateId,
  });

  if (parsed.credits) {
    const pack = brand.pricing.apiPacks.find((p) => p.credits === opts.credits);
    if (!pack) throw new Error("Unknown credit pack");
    const amount = Math.round(convertFromUsd(pack.usd, opts.currency) * 100);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      client_reference_id: opts.userId,
      success_url: `${opts.origin}/app/billing?success=1`,
      cancel_url: `${opts.origin}/app/billing?canceled=1`,
      automatic_tax: { enabled: true },
      tax_id_collection: { enabled: true },
      billing_address_collection: "required",
      metadata,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency,
            unit_amount: amount,
            product_data: { name: `${brand.name} API credits (${pack.credits.toLocaleString()})` },
          },
        },
      ],
    });
    return { demo: false, url: session.url };
  }

  const plan = parsed.plan!;
  const interval = parsed.interval!;
  const priceId = stripePriceId(plan, interval);
  const usd =
    plan === "business"
      ? interval === "year"
        ? brand.pricing.businessYearlyUsd
        : brand.pricing.businessMonthlyUsd
      : interval === "year"
        ? brand.pricing.proYearlyUsd
        : brand.pricing.proMonthlyUsd;

  const lineItem = priceId
    ? { quantity: 1, price: priceId }
    : {
        quantity: 1,
        price_data: {
          currency,
          unit_amount: Math.round(convertFromUsd(usd, opts.currency) * 100),
          recurring: { interval },
          product_data: { name: `${brand.name} ${plan === "business" ? "Business" : "Pro"}` },
        },
      };

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    client_reference_id: opts.userId,
    success_url: `${opts.origin}/app/billing?success=1`,
    cancel_url: `${opts.origin}/app/billing?canceled=1`,
    automatic_tax: { enabled: true },
    tax_id_collection: { enabled: true },
    billing_address_collection: "required",
    metadata,
    subscription_data: {
      metadata: {
        user_id: opts.userId,
        workspaceId: opts.workspace.id,
        affiliate_id: opts.affiliateId || "",
        plan,
        billing_period: interval,
      },
    },
    line_items: [lineItem],
  });
  return { demo: false, url: session.url };
}
