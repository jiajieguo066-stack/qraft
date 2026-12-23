import { NextResponse } from "next/server";
import { requireWorkspace } from "@/lib/api-auth";
import { getDb, nowUtc } from "@/lib/db";
import { isSafeDestination } from "@/lib/qr/payload";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireWorkspace();
  if ("error" in auth) return auth.error;
  const { id } = await params;
  const body = await req.json();
  const row = getDb().prepare("SELECT * FROM qr_codes WHERE id = ? AND workspace_id = ?").get(id, auth.workspace.id);
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (body.destination_url) {
    const safe = isSafeDestination(body.destination_url);
    if (!safe.ok) return NextResponse.json({ error: safe.reason }, { status: 400 });
  }
  getDb()
    .prepare("UPDATE qr_codes SET name = COALESCE(?, name), destination_url = COALESCE(?, destination_url), hosted_json = COALESCE(?, hosted_json), style_json = COALESCE(?, style_json), updated_at = ? WHERE id = ?")
    .run(body.name ?? null, body.destination_url ?? null, body.hosted_json ?? null, body.style_json ?? null, nowUtc(), id);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireWorkspace();
  if ("error" in auth) return auth.error;
  const { id } = await params;
  getDb().prepare("DELETE FROM qr_codes WHERE id = ? AND workspace_id = ?").run(id, auth.workspace.id);
  return NextResponse.json({ ok: true });
}
