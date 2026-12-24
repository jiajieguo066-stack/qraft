import { NextResponse } from "next/server";
import { renderBarcodeSvg, validateBarcode } from "@/lib/barcode";
import { barcodeBcidFromPage, getBarcodePseoPage } from "@/lib/pseo";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const page = body.slug ? getBarcodePseoPage(String(body.slug)) : null;
    const format = String(body.format || page?.generator.barcode_format || "CODE128");
    const bcid = String(body.bcid || (page ? barcodeBcidFromPage(page) : format));
    const value = String(body.value || "");
    const invalid = validateBarcode(format, value);
    if (invalid) return NextResponse.json({ error: invalid }, { status: 400 });
    const svg = await renderBarcodeSvg(format, value, bcid);
    return NextResponse.json({ svg, bcid, format });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to render barcode" }, { status: 400 });
  }
}
