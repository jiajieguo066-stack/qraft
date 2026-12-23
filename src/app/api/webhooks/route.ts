import { NextResponse } from "next/server";
import { requireWorkspace } from "@/lib/api-auth";
import { getDb, newId, nowUtc } from "@/lib/db";
import { testWebhook } from "@/lib/webhooks";

export async function GET() {
  const auth = await requireWorkspace();
  if ("error" in auth) return auth.error;
  const items = getDb().prepare("SELECT * FROM webhooks WHERE workspace_id = ?").all(auth.workspace.id);
  const deliveries = getDb()
    .prepare(
      `SELECT d.* FROM webhook_deliveries d
       JOIN webhooks w ON w.id = d.webhook_id
       WHERE w.workspace_id = ?
       ORDER BY d.created_at DESC LIMIT 30`,
    )
    .all(auth.workspace.id);
  return NextResponse.json({ items, deliveries });
}

export async function POST(req: Request) {
  const auth = await requireWorkspace();
  if ("error" in auth) return auth.error;
  const body = await req.json();
  if (body.testId) {
    const result = await testWebhook(body.testId);
    return NextResponse.json(result);
  }
  const count = (getDb().prepare("SELECT COUNT(*) as n FROM webhooks WHERE workspace_id = ?").get(auth.workspace.id) as { n: number }).n;
  if (count >= 10) return NextResponse.json({ error: "Up to 10 webhook endpoints per scope" }, { status: 400 });
  const id = newId("wh_");
  const secret = `whsec_${crypto.randomUUID().replace(/-/g, "")}`;
  getDb()
    .prepare("INSERT INTO webhooks (id, workspace_id, url, secret, events, created_at) VALUES (?, ?, ?, ?, ?, ?)")
    .run(id, auth.workspace.id, body.url, secret, body.events || "qrcode.scanned,link.clicked", nowUtc());
  return NextResponse.json({ id, secret });
}
