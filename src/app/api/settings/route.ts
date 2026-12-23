import { NextResponse } from "next/server";
import { requireWorkspace } from "@/lib/api-auth";
import { getDb } from "@/lib/db";

export async function PATCH(req: Request) {
  const auth = await requireWorkspace();
  if ("error" in auth) return auth.error;
  const body = await req.json();
  getDb()
    .prepare(
      `UPDATE workspaces SET
        name = COALESCE(?, name),
        timezone = COALESCE(?, timezone),
        currency = COALESCE(?, currency),
        tax_id = COALESCE(?, tax_id),
        locale = COALESCE(?, locale),
        custom_domain = COALESCE(?, custom_domain)
       WHERE id = ?`,
    )
    .run(body.name ?? null, body.timezone ?? null, body.currency ?? null, body.taxId ?? null, body.locale ?? null, body.customDomain ?? null, auth.workspace.id);
  return NextResponse.json({ ok: true });
}
