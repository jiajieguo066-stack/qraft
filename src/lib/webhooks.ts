import crypto from "crypto";
import { getDb, newId, nowUtc } from "./db";

export function signPayload(secret: string, body: string) {
  return crypto.createHmac("sha256", secret).update(body).digest("hex");
}

export async function dispatchWebhooks(workspaceId: string, event: string, data: unknown) {
  const hooks = getDb()
    .prepare("SELECT * FROM webhooks WHERE workspace_id = ?")
    .all(workspaceId) as { id: string; url: string; secret: string; events: string }[];

  for (const hook of hooks) {
    const events = hook.events.split(",").map((s) => s.trim());
    if (!events.includes(event) && !events.includes("*")) continue;
    const payload = JSON.stringify({ event, createdAt: nowUtc(), data });
    const signature = signPayload(hook.secret, payload);
    let status = "failed";
    let code: number | null = null;
    try {
      const res = await fetch(hook.url, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-qraft-signature": signature,
          "x-qraft-event": event,
        },
        body: payload,
      });
      code = res.status;
      status = res.ok ? "delivered" : "failed";
    } catch {
      status = "failed";
    }
    getDb()
      .prepare(
        "INSERT INTO webhook_deliveries (id, webhook_id, event, status, response_code, payload, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
      )
      .run(newId("whd_"), hook.id, event, status, code, payload, nowUtc());
  }
}

export async function testWebhook(webhookId: string) {
  const hook = getDb().prepare("SELECT * FROM webhooks WHERE id = ?").get(webhookId) as
    | { id: string; url: string; secret: string; workspace_id: string }
    | undefined;
  if (!hook) throw new Error("Webhook not found");
  const payload = JSON.stringify({ event: "webhook.test", createdAt: nowUtc(), data: { ok: true } });
  const signature = signPayload(hook.secret, payload);
  let status = "failed";
  let code: number | null = null;
  try {
    const res = await fetch(hook.url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-qraft-signature": signature,
        "x-qraft-event": "webhook.test",
      },
      body: payload,
    });
    code = res.status;
    status = res.ok ? "delivered" : "failed";
  } catch {
    status = "failed";
  }
  getDb()
    .prepare(
      "INSERT INTO webhook_deliveries (id, webhook_id, event, status, response_code, payload, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    )
    .run(newId("whd_"), hook.id, "webhook.test", status, code, payload, nowUtc());
  return { status, code };
}
