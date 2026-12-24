import { NextResponse } from "next/server";
import { requireWorkspace } from "@/lib/api-auth";
import { execute, newId, newSlug, nowUtc, queryAll } from "@/lib/db";
import { destinationFromFields, encodeStaticPayload, hostedTypes, isDynamicType, isSafeDestination } from "@/lib/qr/payload";
import { defaultStyle } from "@/lib/qr/style";
import { assertQuota, startTrialIfNeeded } from "@/lib/workspace";
import { getOrigin } from "@/lib/request";
import { trackServer } from "@/lib/analytics-server";

export async function GET() {
  const auth = await requireWorkspace();
  if ("error" in auth) return auth.error;
  const rows = await queryAll("SELECT * FROM qr_codes WHERE workspace_id = ? ORDER BY created_at DESC", [auth.workspace.id]);
  return NextResponse.json({ items: rows });
}

export async function POST(req: Request) {
  const auth = await requireWorkspace();
  if ("error" in auth) return auth.error;
  try {
    await assertQuota(auth.workspace, "qr");
    const body = await req.json();
    const type = body.qr_type || "url";
    const kind = isDynamicType(type) ? "dynamic" : "static";
    const origin = await getOrigin();
    const slug = kind === "dynamic" ? newSlug() : null;
    const fields = body.fields || {};
    const payload = kind === "static" ? encodeStaticPayload(type, fields) : `${origin}/r/${slug}`;
    const destination = kind === "dynamic" ? destinationFromFields(type, fields, origin, slug!) : null;
    if (destination) {
      const safe = isSafeDestination(destination);
      if (!safe.ok) return NextResponse.json({ error: safe.reason }, { status: 400 });
    }
    if (kind === "dynamic") {
      const started = !auth.workspace.trial_started_at;
      await startTrialIfNeeded(auth.workspace);
      if (started) {
        await trackServer("trial_started", { trial_type: "dynamic_qr", user_id: auth.user.id });
        await trackServer("activation_completed", { activation_type: "first_dynamic_qr", user_id: auth.user.id });
      }
    }
    const id = newId("qr_");
    const now = nowUtc();
    await execute(
      `INSERT INTO qr_codes (id, workspace_id, name, mode, qr_type, kind, payload, destination_url, slug, style_json, hosted_json, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        auth.workspace.id,
        body.name || `${type} code`,
        body.mode || "custom",
        type,
        kind,
        payload,
        destination,
        slug,
        JSON.stringify(body.style || defaultStyle),
        hostedTypes().includes(type) ? JSON.stringify(body.hosted || fields) : null,
        now,
        now,
      ],
    );
    await trackServer("qr_generated", {
      code_type: type,
      is_dynamic: kind === "dynamic",
      style: body.mode || "custom",
      user_id: auth.user.id,
    });
    return NextResponse.json({ id, slug, payload, destination });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to create" }, { status: 400 });
  }
}
