import { NextResponse } from "next/server";
import { requireWorkspace } from "@/lib/api-auth";
import { execute, newId, newSlug, nowUtc, queryAll } from "@/lib/db";
import { isSafeDestination } from "@/lib/qr/payload";
import { assertQuota, startTrialIfNeeded } from "@/lib/workspace";
import { trackServer } from "@/lib/analytics-server";

export async function GET() {
  const auth = await requireWorkspace();
  if ("error" in auth) return auth.error;
  const items = await queryAll("SELECT * FROM smart_links WHERE workspace_id = ? ORDER BY created_at DESC", [auth.workspace.id]);
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const auth = await requireWorkspace();
  if ("error" in auth) return auth.error;
  try {
    await assertQuota(auth.workspace, "links");
    const body = await req.json();
    const safe = isSafeDestination(body.destination_url || "");
    if (!safe.ok) return NextResponse.json({ error: safe.reason }, { status: 400 });
    const started = !auth.workspace.trial_started_at;
    await startTrialIfNeeded(auth.workspace);
    if (started) {
      await trackServer("trial_started", { trial_type: "smart_link", user_id: auth.user.id });
    }
    const id = newId("lnk_");
    const slug = newSlug();
    await execute("INSERT INTO smart_links (id, workspace_id, name, slug, destination_url, created_at) VALUES (?, ?, ?, ?, ?, ?)", [
      id,
      auth.workspace.id,
      body.name || "Smart Link",
      slug,
      body.destination_url,
      nowUtc(),
    ]);
    return NextResponse.json({ id, slug });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to create" }, { status: 400 });
  }
}
