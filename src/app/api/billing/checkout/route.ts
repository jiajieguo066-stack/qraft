import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { AFFILIATE_COOKIE, sanitizeAffiliateId } from "@/lib/affiliate";
import { getSessionUser, getUserById } from "@/lib/auth";
import { createCheckoutSession } from "@/lib/billing";
import { getOrigin } from "@/lib/request";
import { getWorkspaceForUser } from "@/lib/workspace";
import type { Currency } from "@/config/brand";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in to continue checkout" }, { status: 401 });
  const workspace = await getWorkspaceForUser(user.id);
  if (!workspace) return NextResponse.json({ error: "No workspace" }, { status: 400 });
  const body = await req.json();
  const origin = await getOrigin();
  const dbUser = await getUserById(user.id);
  const jar = await cookies();
  const affiliateId = sanitizeAffiliateId(dbUser?.affiliate_id || jar.get(AFFILIATE_COOKIE)?.value);
  try {
    const result = await createCheckoutSession({
      workspace,
      userId: user.id,
      affiliateId,
      kind: body.kind,
      credits: body.credits,
      currency: (body.currency || workspace.currency || "USD") as Currency,
      taxId: body.taxId,
      origin,
    });
    return NextResponse.json(result);
  } catch (error) {
    const status = (error as Error & { status?: number }).status || 400;
    return NextResponse.json({ error: error instanceof Error ? error.message : "Checkout failed" }, { status });
  }
}
