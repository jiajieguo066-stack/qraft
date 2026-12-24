import { NextResponse } from "next/server";
import { requireWorkspace } from "@/lib/api-auth";
import { execute, newId, nowUtc, queryAll, queryOne } from "@/lib/db";
import { testWebhook } from "@/lib/webhooks";

export async function GET() {
  const auth = await requireWorkspace();
  if ("error" in auth) return auth.error;
  const items = await queryAll("SELECT * FROM webhooks WHERE workspace_id = ?", [auth.workspace.id]);
  const deliveries = await queryAll(
    `SELECT d.* FROM webhook_deliveries d
     JOIN webhooks w ON w.id = d.webhook_id
     WHERE w.workspace_id = ?
     ORDER BY d.created_at DESC LIMIT 30`,
    [auth.workspace.id],
  );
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
  const count = (await queryOne<{ n: number }>("SELECT COUNT(*) as n FROM webhooks WHERE workspace_id = ?", [auth.workspace.id]))?.n || 0;
  if (count >= 10) return NextResponse.json({ error: "Up to 10 webhook endpoints per scope" }, { status: 400 });
  const id = newId("wh_");
  const secret = `whsec_${crypto.randomUUID().replace(/-/g, "")}`;
  await execute("INSERT INTO webhooks (id, workspace_id, url, secret, events, created_at) VALUES (?, ?, ?, ?, ?, ?)", [
    id,
    auth.workspace.id,
    body.url,
    secret,
    body.events || "qrcode.scanned,link.clicked",
    nowUtc(),
  ]);
  return NextResponse.json({ id, secret });
}
