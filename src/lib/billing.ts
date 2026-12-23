import Stripe from "stripe";
import { brand, convertFromUsd, type Currency } from "@/config/brand";
import { getDb } from "./db";
import type { Workspace } from "./workspace";

export function stripeEnabled() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) return null;
  return new Stripe(process.env.STRIPE_SECRET_KEY);
}

export function applyDemoPremium(workspaceId: string, interval: "month" | "year") {
  getDb()
    .prepare("UPDATE workspaces SET plan = 'premium', billing_interval = ? WHERE id = ?")
    .run(interval, workspaceId);
}

export function applyDemoCredits(workspaceId: string, credits: number) {
  getDb().prepare("UPDATE workspaces SET api_credits = api_credits + ? WHERE id = ?").run(credits, workspaceId);
}

export async function createCheckoutSession(opts: {
  workspace: Workspace;
  kind: "premium_month" | "premium_year" | "credits";
  credits?: number;
  currency: Currency;
  taxId?: string;
  origin: string;
}) {
  const stripe = getStripe();
  const currency = opts.currency.toLowerCase();
  if (!stripe) {
    if (opts.kind === "credits") {
      applyDemoCredits(opts.workspace.id, opts.credits || 0);
    } else {
      applyDemoPremium(opts.workspace.id, opts.kind === "premium_year" ? "year" : "month");
    }
    if (opts.taxId) {
      getDb().prepare("UPDATE workspaces SET tax_id = ?, currency = ? WHERE id = ?").run(opts.taxId, opts.currency, opts.workspace.id);
    }
    return { demo: true, url: `${opts.origin}/app/billing?upgraded=1` };
  }

  const metadata = {
    workspaceId: opts.workspace.id,
    kind: opts.kind,
    credits: String(opts.credits || 0),
    taxId: opts.taxId || "",
    merchantOfRecordReady: "true",
    stripeTax: "automatic",
  };

  if (opts.kind === "credits") {
    const pack = brand.pricing.apiPacks.find((p) => p.credits === opts.credits);
    if (!pack) throw new Error("Unknown credit pack");
    const amount = Math.round(convertFromUsd(pack.usd, opts.currency) * 100);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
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

  const usd = opts.kind === "premium_year" ? brand.pricing.premiumYearlyUsd : brand.pricing.premiumMonthlyUsd;
  const amount = Math.round(convertFromUsd(usd, opts.currency) * 100);
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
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
          recurring: { interval: opts.kind === "premium_year" ? "year" : "month" },
          product_data: { name: `${brand.name} Premium` },
        },
      },
    ],
  });
  return { demo: false, url: session.url };
}
