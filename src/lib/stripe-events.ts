import type Stripe from "stripe";
import { execute, newId, nowUtc, queryOne } from "./db";
import { getUserById, getUserByStripeCustomer } from "./auth";
import { applyPlanToOwner } from "./workspace";
import { trackServer } from "./analytics-server";
import { brand } from "@/config/brand";
import { parseCheckoutKind, type PaidPlan } from "./plans";

async function audit(kind: string, detail: unknown, userId?: string | null, workspaceId?: string | null) {
  await execute("INSERT INTO audit_events (id, user_id, workspace_id, kind, detail, created_at) VALUES (?, ?, ?, ?, ?, ?)", [
    newId("aud_"),
    userId || null,
    workspaceId || null,
    kind,
    JSON.stringify(detail),
    nowUtc(),
  ]);
}

async function resolveUser(opts: { userId?: string | null; customerId?: string | null; workspaceId?: string | null }) {
  if (opts.userId) {
    const user = await getUserById(opts.userId);
    if (user) return user;
  }
  if (opts.customerId) {
    const user = await getUserByStripeCustomer(opts.customerId);
    if (user) return user;
  }
  if (opts.workspaceId) {
    const ws = await queryOne<{ owner_id: string }>("SELECT owner_id FROM workspaces WHERE id = ?", [opts.workspaceId]);
    if (ws) return getUserById(ws.owner_id);
  }
  return undefined;
}

function planFromMetadata(metadata: Stripe.Metadata | null | undefined, fallback: PaidPlan = "pro"): { plan: PaidPlan; interval: "month" | "year" | null } {
  const kind = metadata?.kind;
  if (kind) {
    try {
      const parsed = parseCheckoutKind(kind);
      if (parsed.plan) return { plan: parsed.plan, interval: parsed.interval };
    } catch {
      // Fall through to explicit plan metadata.
    }
  }
  const plan = metadata?.plan === "business" ? "business" : fallback;
  const interval = metadata?.billing_period === "year" || metadata?.billing_period === "month" ? metadata.billing_period : null;
  return { plan, interval };
}

export async function alreadyProcessed(eventId: string) {
  const row = await queryOne("SELECT event_id FROM stripe_webhook_events WHERE event_id = ?", [eventId]);
  return Boolean(row);
}

export async function markProcessed(eventId: string, type: string) {
  try {
    await execute("INSERT INTO stripe_webhook_events (event_id, type, processed_at) VALUES (?, ?, ?)", [eventId, type, nowUtc()]);
    return true;
  } catch {
    return false;
  }
}

export async function handleStripeEvent(event: Stripe.Event) {
  if (await alreadyProcessed(event.id)) {
    return { duplicate: true };
  }

  switch (event.type) {
    case "checkout.session.completed":
      await onCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
      break;
    case "invoice.paid":
      await onInvoicePaid(event.data.object as Stripe.Invoice);
      break;
    case "customer.subscription.updated":
      await onSubscriptionUpdated(event.data.object as Stripe.Subscription);
      break;
    case "customer.subscription.deleted":
      await onSubscriptionDeleted(event.data.object as Stripe.Subscription);
      break;
    case "charge.refunded":
      await onChargeRefunded(event.data.object as Stripe.Charge);
      break;
    case "charge.dispute.created":
      await onDisputeCreated(event.data.object as Stripe.Dispute);
      break;
    default:
      break;
  }

  const inserted = await markProcessed(event.id, event.type);
  return { duplicate: !inserted };
}

async function onCheckoutCompleted(session: Stripe.Checkout.Session) {
  const userId = session.metadata?.user_id || session.client_reference_id || undefined;
  const workspaceId = session.metadata?.workspaceId;
  const customerId = typeof session.customer === "string" ? session.customer : session.customer?.id;
  const subscriptionId = typeof session.subscription === "string" ? session.subscription : session.subscription?.id;
  const user = await resolveUser({ userId, customerId, workspaceId });
  if (!user) {
    await audit("stripe.checkout.unmatched", { sessionId: session.id, userId, customerId });
    return;
  }

  if (session.metadata?.affiliate_id && !user.affiliate_id) {
    await execute("UPDATE users SET affiliate_id = ?, referred_at = COALESCE(referred_at, ?) WHERE id = ?", [
      session.metadata.affiliate_id,
      nowUtc(),
      user.id,
    ]);
  }

  if (session.mode === "payment" || session.metadata?.kind === "credits") {
    const credits = Number(session.metadata?.credits || 0);
    if (credits > 0 && workspaceId) {
      await execute("UPDATE workspaces SET api_credits = api_credits + ? WHERE id = ?", [credits, workspaceId]);
    }
    await audit("stripe.credits.purchased", { sessionId: session.id, credits }, user.id, workspaceId);
    return;
  }

  const { plan, interval } = planFromMetadata(session.metadata);
  await applyPlanToOwner({
    userId: user.id,
    workspaceId,
    plan,
    interval,
    status: "active",
    customerId,
    subscriptionId,
  });

  const value =
    plan === "business"
      ? interval === "year"
        ? brand.pricing.businessYearlyUsd
        : brand.pricing.businessMonthlyUsd
      : interval === "year"
        ? brand.pricing.proYearlyUsd
        : brand.pricing.proMonthlyUsd;

  await trackServer("purchase_completed", {
    transaction_id: session.id,
    plan,
    billing_period: interval || "month",
    value,
    currency: (session.currency || "usd").toUpperCase(),
    is_first_purchase: user.plan === "free" || !user.plan,
    user_id: user.id,
    affiliate_id: session.metadata?.affiliate_id || user.affiliate_id,
  });
  await audit("stripe.checkout.completed", { sessionId: session.id, plan, interval }, user.id, workspaceId);
}

async function onInvoicePaid(invoice: Stripe.Invoice) {
  if ((invoice.amount_paid || 0) === 0) return;
  const customerId = typeof invoice.customer === "string" ? invoice.customer : invoice.customer?.id;
  const parentSub = invoice.parent?.subscription_details?.subscription;
  const legacySub = (invoice as Stripe.Invoice & { subscription?: string | { id: string } | null }).subscription;
  const subscriptionRef = parentSub || legacySub;
  const subscriptionId = typeof subscriptionRef === "string" ? subscriptionRef : subscriptionRef?.id;
  const invoiceMeta = invoice.parent?.subscription_details?.metadata || invoice.metadata;
  const user = await resolveUser({ customerId, userId: invoiceMeta?.user_id });
  if (!user) {
    await audit("stripe.invoice.unmatched", { invoiceId: invoice.id, customerId });
    return;
  }
  const plan = (user.plan === "business" ? "business" : user.plan === "pro" || user.plan === "premium" ? "pro" : "pro") as PaidPlan;
  await applyPlanToOwner({
    userId: user.id,
    plan: user.plan === "free" ? plan : user.plan || plan,
    interval: user.plan_interval,
    status: "active",
    customerId,
    subscriptionId,
  });
  const grant = (user.plan === "business" ? 500 : 200);
  await execute("UPDATE workspaces SET api_credits = api_credits + ? WHERE owner_id = ?", [grant, user.id]);
  await audit("stripe.invoice.paid", { invoiceId: invoice.id, amount: invoice.amount_paid, grant }, user.id);
}

async function onSubscriptionUpdated(subscription: Stripe.Subscription) {
  const customerId = typeof subscription.customer === "string" ? subscription.customer : subscription.customer.id;
  const user = await resolveUser({
    customerId,
    userId: subscription.metadata?.user_id,
    workspaceId: subscription.metadata?.workspaceId,
  });
  if (!user) return;
  const status = subscription.status;
  const { plan, interval } = planFromMetadata(subscription.metadata, user.plan === "business" ? "business" : "pro");
  if (status === "canceled" || status === "unpaid" || status === "incomplete_expired") {
    await applyPlanToOwner({
      userId: user.id,
      plan: "free",
      interval: null,
      status,
      customerId,
      subscriptionId: subscription.id,
    });
    return;
  }
  await applyPlanToOwner({
    userId: user.id,
    plan,
    interval: interval || user.plan_interval,
    status,
    customerId,
    subscriptionId: subscription.id,
  });
}

async function onSubscriptionDeleted(subscription: Stripe.Subscription) {
  const customerId = typeof subscription.customer === "string" ? subscription.customer : subscription.customer.id;
  const user = await resolveUser({
    customerId,
    userId: subscription.metadata?.user_id,
    workspaceId: subscription.metadata?.workspaceId,
  });
  if (!user) return;
  await applyPlanToOwner({
    userId: user.id,
    plan: "free",
    interval: null,
    status: "canceled",
    customerId,
    subscriptionId: subscription.id,
  });
  await trackServer("subscription_cancelled", {
    plan: user.plan,
    reason: subscription.cancellation_details?.reason || "canceled",
    user_id: user.id,
    affiliate_id: user.affiliate_id,
  });
  await audit("stripe.subscription.deleted", { subscriptionId: subscription.id }, user.id);
}

async function onChargeRefunded(charge: Stripe.Charge) {
  const customerId = typeof charge.customer === "string" ? charge.customer : charge.customer?.id;
  const user = await resolveUser({ customerId });
  if (!user) {
    await audit("stripe.refund.unmatched", { chargeId: charge.id, customerId });
    return;
  }
  await applyPlanToOwner({
    userId: user.id,
    plan: "free",
    interval: null,
    status: "refunded",
    customerId,
  });
  await execute("UPDATE users SET flagged = 1 WHERE id = ?", [user.id]);
  await audit("stripe.charge.refunded", { chargeId: charge.id, amount: charge.amount_refunded }, user.id);
}

async function onDisputeCreated(dispute: Stripe.Dispute) {
  const chargeId = typeof dispute.charge === "string" ? dispute.charge : dispute.charge?.id;
  await audit("stripe.dispute.created", { disputeId: dispute.id, chargeId, reason: dispute.reason });
  const customerId = typeof dispute.payment_intent === "string" ? undefined : undefined;
  void customerId;
  // Flag any user whose customer matches via charge lookup is not always present; mark audit and
  // downgrade when we can resolve a customer from the dispute object.
  const maybeCustomer = (dispute as Stripe.Dispute & { customer?: string | { id: string } }).customer;
  const resolvedCustomer = typeof maybeCustomer === "string" ? maybeCustomer : maybeCustomer?.id;
  if (!resolvedCustomer) return;
  const user = await resolveUser({ customerId: resolvedCustomer });
  if (!user) return;
  await applyPlanToOwner({
    userId: user.id,
    plan: "free",
    interval: null,
    status: "disputed",
    customerId: resolvedCustomer,
  });
  await execute("UPDATE users SET flagged = 1 WHERE id = ?", [user.id]);
}
