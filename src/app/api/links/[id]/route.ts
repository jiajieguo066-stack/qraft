import { NextResponse } from "next/server";
import { requireWorkspace } from "@/lib/api-auth";
import { execute } from "@/lib/db";
import { isSafeDestination } from "@/lib/qr/payload";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireWorkspace();
  if ("error" in auth) return auth.error;
  const { id } = await params;
  const body = await req.json();
  if (body.destination_url) {
    const safe = isSafeDestination(body.destination_url);
    if (!safe.ok) return NextResponse.json({ error: safe.reason }, { status: 400 });
  }
  await execute("UPDATE smart_links SET name = COALESCE(?, name), destination_url = COALESCE(?, destination_url) WHERE id = ? AND workspace_id = ?", [
    body.name ?? null,
    body.destination_url ?? null,
    id,
    auth.workspace.id,
  ]);
  return NextResponse.json({ ok: true });
}
