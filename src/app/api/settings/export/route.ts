import { NextResponse } from "next/server";
import { requireWorkspace } from "@/lib/api-auth";
import { queryAll } from "@/lib/db";

export async function GET() {
  const auth = await requireWorkspace();
  if ("error" in auth) return auth.error;
  const payload = {
    exportedAt: new Date().toISOString(),
    workspace: { ...auth.workspace, api_key: undefined },
    qrCodes: await queryAll("SELECT * FROM qr_codes WHERE workspace_id = ?", [auth.workspace.id]),
    smartLinks: await queryAll("SELECT * FROM smart_links WHERE workspace_id = ?", [auth.workspace.id]),
    barcodes: await queryAll("SELECT * FROM barcodes WHERE workspace_id = ?", [auth.workspace.id]),
    scans: await queryAll(
      "SELECT occurred_at, slug, device_type, os, browser, referrer, utm_source, utm_medium, utm_campaign FROM scan_events WHERE workspace_id = ?",
      [auth.workspace.id],
    ),
  };
  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: { "content-type": "application/json", "content-disposition": "attachment; filename=qraft-export.json" },
  });
}
