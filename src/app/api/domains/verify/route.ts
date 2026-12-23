import { NextResponse } from "next/server";
import { requireWorkspace } from "@/lib/api-auth";
import { getDb } from "@/lib/db";

export async function POST() {
  const auth = await requireWorkspace();
  if ("error" in auth) return auth.error;
  if (!auth.workspace.custom_domain) return NextResponse.json({ error: "Set a custom domain first" }, { status: 400 });
  // Demo verification: mark verified after the operator confirms the CNAME instructions.
  getDb().prepare("UPDATE workspaces SET custom_domain_verified = 1 WHERE id = ?").run(auth.workspace.id);
  return NextResponse.json({ ok: true, verified: true });
}
