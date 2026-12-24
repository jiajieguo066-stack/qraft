import { NextResponse } from "next/server";
import { requireWorkspace } from "@/lib/api-auth";
import { execute } from "@/lib/db";

export async function POST() {
  const auth = await requireWorkspace();
  if ("error" in auth) return auth.error;
  if (!auth.workspace.custom_domain) return NextResponse.json({ error: "Set a custom domain first" }, { status: 400 });
  await execute("UPDATE workspaces SET custom_domain_verified = 1 WHERE id = ?", [auth.workspace.id]);
  return NextResponse.json({ ok: true, verified: true });
}
