import { NextResponse } from "next/server";
import { requireWorkspace } from "@/lib/api-auth";
import { execute } from "@/lib/db";

export async function POST() {
  const auth = await requireWorkspace();
  if ("error" in auth) return auth.error;
  if (auth.workspace.kind === "personal") {
    return NextResponse.json({ error: "Personal workspace cannot be deleted. Delete the account instead." }, { status: 400 });
  }
  await execute("DELETE FROM workspaces WHERE id = ?", [auth.workspace.id]);
  return NextResponse.json({ ok: true });
}
