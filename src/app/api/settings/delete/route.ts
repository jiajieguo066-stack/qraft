import { NextResponse } from "next/server";
import { requireWorkspace } from "@/lib/api-auth";
import { getDb } from "@/lib/db";

export async function POST() {
  const auth = await requireWorkspace();
  if ("error" in auth) return auth.error;
  if (auth.workspace.kind === "personal") {
    return NextResponse.json({ error: "Personal workspace cannot be deleted. Delete the account instead." }, { status: 400 });
  }
  getDb().prepare("DELETE FROM workspaces WHERE id = ?").run(auth.workspace.id);
  return NextResponse.json({ ok: true });
}
