import { NextResponse } from "next/server";
import { recordScan } from "@/lib/scan-analytics";
import { queryOne } from "@/lib/db";
import { clientIp } from "@/lib/request";
import { dynamicLinksActive, getWorkspaceById } from "@/lib/workspace";
import { trackServer } from "@/lib/analytics-server";

const NOINDEX = { "X-Robots-Tag": "noindex, nofollow" };

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const qr = await queryOne<{ id: string; workspace_id: string; destination_url: string; qr_type: string }>(
    "SELECT * FROM qr_codes WHERE slug = ?",
    [slug],
  );
  const link = !qr
    ? await queryOne<{ id: string; workspace_id: string; destination_url: string }>("SELECT * FROM smart_links WHERE slug = ?", [slug])
    : null;

  const asset = qr || link;
  if (!asset) return NextResponse.json({ error: "Not found" }, { status: 404, headers: NOINDEX });

  const ws = await getWorkspaceById(asset.workspace_id);
  if (!ws) return NextResponse.json({ error: "Not found" }, { status: 404, headers: NOINDEX });

  if (!dynamicLinksActive(ws)) {
    await trackServer("dynamic_qr_deactivated", { qr_id: asset.id, user_id: ws.owner_id });
    await trackServer("trial_expired", { converted: false, user_id: ws.owner_id });
    return new NextResponse(
      `<!doctype html><html><head><meta name="robots" content="noindex,nofollow"></head><body style="font-family:sans-serif;padding:48px;background:#f4f0e8"><h1>This dynamic link is paused</h1><p>The 7-day trial ended. Upgrade the workspace to restore redirects.</p></body></html>`,
      { headers: { "content-type": "text/html", ...NOINDEX } },
    );
  }

  const url = new URL(req.url);
  await recordScan({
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
    const redirect = NextResponse.redirect(new URL(dest, req.url), 302);
    redirect.headers.set("X-Robots-Tag", "noindex, nofollow");
    return redirect;
  }
  const redirect = NextResponse.redirect(dest, 302);
  redirect.headers.set("X-Robots-Tag", "noindex, nofollow");
  return redirect;
}
