import { NextResponse } from "next/server";
import { requireWorkspace } from "@/lib/api-auth";
import { getDb, newId, newSlug, nowUtc } from "@/lib/db";
import { isSafeDestination } from "@/lib/qr/payload";
import { assertQuota, startTrialIfNeeded } from "@/lib/workspace";

export async function GET() {
  const auth = await requireWorkspace();
  if ("error" in auth) return auth.error;
  const items = getDb().prepare("SELECT * FROM smart_links WHERE workspace_id = ? ORDER BY created_at DESC").all(auth.workspace.id);
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const auth = await requireWorkspace();
  if ("error" in auth) return auth.error;
  try {
    assertQuota(auth.workspace, "links");
    const body = await req.json();
    const safe = isSafeDestination(body.destination_url || "");
    if (!safe.ok) return NextResponse.json({ error: safe.reason }, { status: 400 });
    startTrialIfNeeded(auth.workspace);
    const id = newId("lnk_");
    const slug = newSlug();
    getDb()
      .prepare("INSERT INTO smart_links (id, workspace_id, name, slug, destination_url, created_at) VALUES (?, ?, ?, ?, ?, ?)")
      .run(id, auth.workspace.id, body.name || "Smart Link", slug, body.destination_url, nowUtc());
    return NextResponse.json({ id, slug });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to create" }, { status: 400 });
  }
}
