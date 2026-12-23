import crypto from "crypto";
import { UAParser } from "ua-parser-js";
import { getDb, newId, nowUtc } from "./db";
import { dispatchWebhooks } from "./webhooks";

const IP_SALT = process.env.QRAFT_IP_SALT || "qraft-anon-salt";

export function hashIp(ip: string | null) {
  if (!ip) return null;
  return crypto.createHmac("sha256", IP_SALT).update(ip).digest("hex").slice(0, 24);
}

export function parseUa(ua: string | null) {
  const parser = new UAParser(ua || "");
  const device = parser.getDevice();
  const os = parser.getOS();
  const browser = parser.getBrowser();
  const type = device.type === "mobile" || device.type === "tablet" ? device.type : "desktop";
  return {
    device_type: type,
    os: os.name || "Unknown",
    browser: browser.name || "Unknown",
  };
}

export function recordScan(opts: {
  workspaceId: string;
  assetType: "qr" | "link";
  assetId: string;
  slug: string;
  ua: string | null;
  referrer: string | null;
  ip: string | null;
  searchParams: URLSearchParams;
}) {
  const parsed = parseUa(opts.ua);
  const id = newId("scn_");
  getDb()
    .prepare(
      `INSERT INTO scan_events (
        id, workspace_id, asset_type, asset_id, slug, occurred_at, device_type, os, browser, referrer,
        utm_source, utm_medium, utm_campaign, utm_term, utm_content, ip_hash
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      id,
      opts.workspaceId,
      opts.assetType,
      opts.assetId,
      opts.slug,
      nowUtc(),
      parsed.device_type,
      parsed.os,
      parsed.browser,
      opts.referrer,
      opts.searchParams.get("utm_source"),
      opts.searchParams.get("utm_medium"),
      opts.searchParams.get("utm_campaign"),
      opts.searchParams.get("utm_term"),
      opts.searchParams.get("utm_content"),
      hashIp(opts.ip),
    );

  void dispatchWebhooks(opts.workspaceId, opts.assetType === "qr" ? "qrcode.scanned" : "link.clicked", {
    slug: opts.slug,
    assetId: opts.assetId,
    occurredAt: nowUtc(),
    device: parsed,
  });

  return id;
}

export function analyticsSummary(workspaceId: string, days = 30) {
  const db = getDb();
  const since = new Date(Date.now() - days * 86400000).toISOString();
  const events = db
    .prepare("SELECT * FROM scan_events WHERE workspace_id = ? AND occurred_at >= ? ORDER BY occurred_at ASC")
    .all(workspaceId, since) as Record<string, string>[];

  const byDay: Record<string, number> = {};
  const byDevice: Record<string, number> = {};
  const byOs: Record<string, number> = {};
  const byBrowser: Record<string, number> = {};
  const byAsset: Record<string, number> = {};
  const byUtm: Record<string, number> = {};

  for (const e of events) {
    const day = e.occurred_at.slice(0, 10);
    byDay[day] = (byDay[day] || 0) + 1;
    byDevice[e.device_type || "unknown"] = (byDevice[e.device_type || "unknown"] || 0) + 1;
    byOs[e.os || "Unknown"] = (byOs[e.os || "Unknown"] || 0) + 1;
    byBrowser[e.browser || "Unknown"] = (byBrowser[e.browser || "Unknown"] || 0) + 1;
    byAsset[e.slug] = (byAsset[e.slug] || 0) + 1;
    const utm = e.utm_source || "(direct)";
    byUtm[utm] = (byUtm[utm] || 0) + 1;
  }

  const series = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    series.push({ date: d, scans: byDay[d] || 0 });
  }

  const top = Object.entries(byAsset)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([slug, scans]) => ({ slug, scans }));

  return {
    total: events.length,
    series,
    byDevice,
    byOs,
    byBrowser,
    byUtm,
    top,
    recent: events.slice(-25).reverse(),
  };
}

export function analyticsCsv(workspaceId: string) {
  const rows = getDb()
    .prepare("SELECT occurred_at, slug, asset_type, device_type, os, browser, referrer, utm_source, utm_medium, utm_campaign FROM scan_events WHERE workspace_id = ? ORDER BY occurred_at DESC")
    .all(workspaceId) as Record<string, string>[];
  const header = "occurred_at_utc,slug,asset_type,device_type,os,browser,referrer,utm_source,utm_medium,utm_campaign";
  const lines = rows.map((r) =>
    [r.occurred_at, r.slug, r.asset_type, r.device_type, r.os, r.browser, r.referrer, r.utm_source, r.utm_medium, r.utm_campaign]
      .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
      .join(","),
  );
  return [header, ...lines].join("\n");
}
