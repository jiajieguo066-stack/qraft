import type Database from "better-sqlite3";
import { brand } from "@/config/brand";
import { hashPassword } from "./auth";
import { defaultStyle } from "./qr/style";

export const DEMO_API_KEY = "qk_live_qraft_demo_workspace_key";

export function seedIfEmpty(db: Database.Database) {
  const count = (db.prepare("SELECT COUNT(*) as n FROM users").get() as { n: number }).n;
  if (count > 0) return;
  seed(db);
}

export function seed(db: Database.Database) {
  const now = new Date();
  const created = now.toISOString();
  const userId = "usr_demo_qraft";
  const wsId = "ws_demo_qraft";
  const teamId = "ws_demo_studio";

  db.prepare("INSERT INTO users (id, email, password_hash, name, created_at) VALUES (?, ?, ?, ?, ?)").run(
    userId,
    brand.demoEmail,
    hashPassword(brand.demoPassword),
    "Qraft Demo",
    created,
  );

  db.prepare(
    `INSERT INTO workspaces (id, owner_id, name, kind, plan, trial_started_at, trial_ends_at, api_credits, api_key, timezone, currency, locale, created_at)
     VALUES (?, ?, ?, 'personal', 'free', ?, ?, ?, ?, 'America/New_York', 'USD', 'en', ?)`,
  ).run(
    wsId,
    userId,
    "Personal",
    new Date(now.getTime() - 2 * 86400000).toISOString(),
    new Date(now.getTime() + 5 * 86400000).toISOString(),
    brand.starterApiCredits,
    DEMO_API_KEY,
    created,
  );
  db.prepare("INSERT INTO workspace_members (workspace_id, user_id, role) VALUES (?, ?, 'owner')").run(wsId, userId);

  db.prepare(
    `INSERT INTO workspaces (id, owner_id, name, kind, plan, api_credits, api_key, timezone, created_at)
     VALUES (?, ?, ?, 'team', 'free', ?, ?, 'UTC', ?)`,
  ).run(teamId, userId, "Studio Team", brand.starterApiCredits, "qk_live_qraft_demo_team_key", created);
  db.prepare("INSERT INTO workspace_members (workspace_id, user_id, role) VALUES (?, ?, 'owner')").run(teamId, userId);

  const style = JSON.stringify(defaultStyle);

  const codes = [
    {
      id: "qr_demo_site",
      name: "Studio homepage",
      mode: "custom",
      qr_type: "url",
      kind: "dynamic",
      payload: "/r/studio",
      destination_url: "/",
      slug: "studio",
      hosted_json: null,
    },
    {
      id: "qr_demo_menu",
      name: "Harbor & Rye menu",
      mode: "custom",
      qr_type: "restaurant-menu",
      kind: "dynamic",
      payload: "/r/menu",
      destination_url: "/p/menu",
      slug: "menu",
      hosted_json: JSON.stringify({
        restaurant: "Harbor & Rye",
        tagline: "Seasonal plates, open kitchen",
        sections: [
          { name: "Starters", items: [{ name: "Charred leeks", price: "12", note: "hazelnut, brown butter" }, { name: "Oyster plate", price: "18", note: "rye mignonette" }] },
          { name: "Mains", items: [{ name: "Dry-aged trout", price: "28", note: "fennel, citrus" }, { name: "Short rib", price: "34", note: "smoked potato" }] },
          { name: "Sweets", items: [{ name: "Olive oil cake", price: "11", note: "citrus cream" }] },
        ],
      }),
    },
    {
      id: "qr_demo_vcard",
      name: "Mira Chen card",
      mode: "custom",
      qr_type: "vcard",
      kind: "dynamic",
      payload: "/r/mira",
      destination_url: "/p/mira",
      slug: "mira",
      hosted_json: JSON.stringify({
        firstName: "Mira",
        lastName: "Chen",
        org: "Harbor & Rye",
        title: "General Manager",
        phone: "+1 415 555 0148",
        email: "mira@harborandrye.example",
        url: "https://qraft.app",
      }),
    },
    {
      id: "qr_demo_wifi",
      name: "Guest Wi-Fi",
      mode: "custom",
      qr_type: "wifi",
      kind: "static",
      payload: "WIFI:T:WPA;S:HarborGuest;P:rye-and-salt;;",
      destination_url: null,
      slug: null,
      hosted_json: null,
    },
    {
      id: "qr_demo_coupon",
      name: "Opening week coupon",
      mode: "image",
      qr_type: "coupon",
      kind: "dynamic",
      payload: "/r/rye10",
      destination_url: "/p/rye10",
      slug: "rye10",
      hosted_json: JSON.stringify({
        title: "Opening week",
        code: "RYE10",
        detail: "10% off dinner through Sunday.",
        expires: "This weekend",
      }),
    },
  ];

  const insertQr = db.prepare(
    `INSERT INTO qr_codes (id, workspace_id, name, mode, qr_type, kind, payload, destination_url, slug, style_json, hosted_json, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  for (const c of codes) {
    insertQr.run(c.id, wsId, c.name, c.mode, c.qr_type, c.kind, c.payload, c.destination_url, c.slug, style, c.hosted_json, created, created);
  }

  db.prepare("INSERT INTO smart_links (id, workspace_id, name, slug, destination_url, created_at) VALUES (?, ?, ?, ?, ?, ?)").run(
    "lnk_demo_bio",
    wsId,
    "Harbor bio",
    "harbor",
    "https://qraft.app",
    created,
  );
  db.prepare("INSERT INTO smart_links (id, workspace_id, name, slug, destination_url, created_at) VALUES (?, ?, ?, ?, ?, ?)").run(
    "lnk_demo_press",
    wsId,
    "Press kit",
    "press",
    "https://qraft.app/pricing",
    created,
  );

  db.prepare("INSERT INTO barcodes (id, workspace_id, name, format, value, created_at) VALUES (?, ?, ?, ?, ?, ?)").run(
    "bar_demo_1",
    wsId,
    "House loaf",
    "EAN13",
    "5901234123457",
    created,
  );
  db.prepare("INSERT INTO barcodes (id, workspace_id, name, format, value, created_at) VALUES (?, ?, ?, ?, ?, ?)").run(
    "bar_demo_2",
    wsId,
    "Kitchen crate",
    "CODE128",
    "HARBOR-CRATE-08",
    created,
  );

  const insertScan = db.prepare(
    `INSERT INTO scan_events (id, workspace_id, asset_type, asset_id, slug, occurred_at, device_type, os, browser, referrer, utm_source, utm_medium, utm_campaign, ip_hash)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  const devices = [
    ["mobile", "iOS", "Safari"],
    ["mobile", "Android", "Chrome"],
    ["desktop", "macOS", "Chrome"],
    ["desktop", "Windows", "Edge"],
    ["tablet", "iPadOS", "Safari"],
  ];
  const sources = ["instagram", "poster", "newsletter", null];
  let n = 0;
  for (let day = 29; day >= 0; day--) {
    const scans = 4 + ((day * 7) % 11);
    for (let i = 0; i < scans; i++) {
      const d = devices[(day + i) % devices.length];
      const when = new Date(now.getTime() - day * 86400000 - i * 3600000).toISOString();
      const asset = i % 3 === 0 ? { type: "link", id: "lnk_demo_bio", slug: "harbor" } : i % 2 === 0 ? { type: "qr", id: "qr_demo_menu", slug: "menu" } : { type: "qr", id: "qr_demo_site", slug: "studio" };
      insertScan.run(
        `scn_seed_${n++}`,
        wsId,
        asset.type,
        asset.id,
        asset.slug,
        when,
        d[0],
        d[1],
        d[2],
        i % 2 ? "https://instagram.com" : null,
        sources[i % sources.length],
        sources[i % sources.length] ? "social" : null,
        sources[i % sources.length] ? "spring-menu" : null,
        `anon${(n % 40).toString(16)}`,
      );
    }
  }

  db.prepare("INSERT INTO webhooks (id, workspace_id, url, secret, events, created_at) VALUES (?, ?, ?, ?, ?, ?)").run(
    "wh_demo",
    wsId,
    "https://example.com/qraft-webhook",
    "whsec_demo_qraft_signing_secret",
    "qrcode.scanned,link.clicked",
    created,
  );
}
