import { NextResponse } from "next/server";
import { recordScan } from "@/lib/analytics";
import { getDb } from "@/lib/db";
import { clientIp } from "@/lib/request";
import { dynamicLinksActive, getWorkspaceById } from "@/lib/workspace";

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const db = getDb();
  const qr = db.prepare("SELECT * FROM qr_codes WHERE slug = ?").get(slug) as
    | { id: string; workspace_id: string; destination_url: string; qr_type: string }
    | undefined;
  const link = !qr
    ? (db.prepare("SELECT * FROM smart_links WHERE slug = ?").get(slug) as
        | { id: string; workspace_id: string; destination_url: string }
        | undefined)
    : null;

  const asset = qr || link;
  if (!asset) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const ws = getWorkspaceById(asset.workspace_id);
  if (!ws) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (!dynamicLinksActive(ws)) {
    return new NextResponse(
      `<!doctype html><html><body style="font-family:sans-serif;padding:48px;background:#f4f0e8"><h1>This dynamic link is paused</h1><p>The 7-day trial ended. Upgrade the workspace to restore redirects.</p></body></html>`,
      { headers: { "content-type": "text/html" } },
    );
  }

  const url = new URL(req.url);
  recordScan({
    workspaceId: asset.workspace_id,
    assetType: qr ? "qr" : "link",
    assetId: asset.id,
    slug,
    ua: req.headers.get("user-agent"),
    referrer: req.headers.get("referer"),
    ip: clientIp(req),
    searchParams: url.searchParams,
  });

  const dest = asset.destination_url || "/";
  if (dest.startsWith("/")) {
    return NextResponse.redirect(new URL(dest, req.url), 302);
  }
  return NextResponse.redirect(dest, 302);
}
