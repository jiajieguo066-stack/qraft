import { NextResponse } from "next/server";
import { requireWorkspace } from "@/lib/api-auth";
import { renderBarcodeSvg, validateBarcode } from "@/lib/barcode";
import { execute, newId, nowUtc, queryAll } from "@/lib/db";
import { assertQuota } from "@/lib/workspace";
import type { BarcodeFormat } from "@/config/brand";

export async function GET() {
  const auth = await requireWorkspace();
  if ("error" in auth) return auth.error;
  const items = await queryAll("SELECT * FROM barcodes WHERE workspace_id = ? ORDER BY created_at DESC", [auth.workspace.id]);
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const auth = await requireWorkspace();
  if ("error" in auth) return auth.error;
  try {
    const body = await req.json();
    const format = (body.format || "CODE128") as BarcodeFormat;
    const invalid = validateBarcode(format, body.value || "");
    if (invalid) return NextResponse.json({ error: invalid }, { status: 400 });
    if (body.save) {
      await assertQuota(auth.workspace, "barcodes");
      await execute("INSERT INTO barcodes (id, workspace_id, name, format, value, created_at) VALUES (?, ?, ?, ?, ?, ?)", [
        newId("bar_"),
        auth.workspace.id,
        body.name || format,
        format,
        body.value,
        nowUtc(),
      ]);
    }
    const svg = await renderBarcodeSvg(format, body.value);
    return NextResponse.json({ svg });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to create barcode" }, { status: 400 });
  }
}
