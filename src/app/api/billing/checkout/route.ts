import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { createCheckoutSession } from "@/lib/billing";
import { getOrigin } from "@/lib/request";
import { getWorkspaceForUser } from "@/lib/workspace";
import type { Currency } from "@/config/brand";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in to continue checkout" }, { status: 401 });
  const workspace = getWorkspaceForUser(user.id);
  if (!workspace) return NextResponse.json({ error: "No workspace" }, { status: 400 });
  const body = await req.json();
  const origin = await getOrigin();
  try {
    const result = await createCheckoutSession({
      workspace,
      kind: body.kind,
      credits: body.credits,
      currency: (body.currency || workspace.currency || "USD") as Currency,
      taxId: body.taxId,
      origin,
    });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Checkout failed" }, { status: 400 });
  }
}
