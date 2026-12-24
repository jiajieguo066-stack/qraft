import { NextResponse } from "next/server";
import { requireWorkspace } from "@/lib/api-auth";
import { demoBillingAllowed, stripeEnabled } from "@/lib/billing";
import { trialState } from "@/lib/workspace";

export async function GET() {
  const auth = await requireWorkspace();
  if ("error" in auth) return auth.error;
  return NextResponse.json({
    plan: auth.workspace.plan,
    interval: auth.workspace.billing_interval,
    credits: auth.workspace.api_credits,
    trial: trialState(auth.workspace),
    stripe: stripeEnabled(),
    demo: demoBillingAllowed() && !stripeEnabled(),
    currency: auth.workspace.currency,
    taxId: auth.workspace.tax_id,
  });
}
