import { brand } from "@/config/brand";
import { hashPassword } from "./auth";
import type { DbClient } from "./db/types";
import { siteUrl } from "./site-url";
import { defaultStyle } from "./qr/style";

export const DEMO_API_KEY = "qk_live_qraft_demo_workspace_key";

export async function seedIfEmpty(db: DbClient) {
  const row = await db.queryOne<{ n: number }>("SELECT COUNT(*) as n FROM users");
  if ((row?.n || 0) > 0) return;
  await seed(db);
}

export async function seed(db: DbClient) {
  const now = new Date();
  const created = now.toISOString();
  const userId = "usr_demo_qraft";
  const wsId = "ws_demo_qraft";
  const teamId = "ws_demo_studio";
  const origin = siteUrl();

  await db.execute(
    `INSERT INTO users (id, email, password_hash, name, created_at, plan, plan_status, trial_started_at, trial_reminder_stage)
     VALUES (?, ?, ?, ?, ?, 'free', 'inactive', ?, 0)`,
    [
      userId,
      brand.demoEmail,
      hashPassword(brand.demoPassword),
      "Qraft Demo",
      created,
      new Date(now.getTime() - 2 * 86400000).toISOString(),
    ],
  );

  await db.execute(
    `INSERT INTO workspaces (id, owner_id, name, kind, plan, plan_status, trial_started_at, trial_ends_at, trial_reminder_stage, api_credits, api_key, timezone, currency, locale, created_at)
     VALUES (?, ?, ?, 'personal', 'free', 'inactive', ?, ?, 0, ?, ?, 'America/New_York', 'USD', 'en', ?)`,
    [
      wsId,
      userId,
      "Personal",
      new Date(now.getTime() - 2 * 86400000).toISOString(),
      new Date(now.getTime() + 5 * 86400000).toISOString(),
      brand.starterApiCredits,
      DEMO_API_KEY,
      created,
    ],
  );
  await db.execute("INSERT INTO workspace_members (workspace_id, user_id, role) VALUES (?, ?, 'owner')", [wsId, userId]);

  await db.execute(
    `INSERT INTO workspaces (id, owner_id, name, kind, plan, plan_status, api_credits, api_key, timezone, created_at)
     VALUES (?, ?, ?, 'team', 'free', 'inactive', ?, ?, 'UTC', ?)`,
    [teamId, userId, "Studio Team", brand.starterApiCredits, "qk_live_qraft_demo_team_key", created],
  );
  await db.execute("INSERT INTO workspace_members (workspace_id, user_id, role) VALUES (?, ?, 'owner')", [teamId, userId]);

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
      hosted_json: null as string | null,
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
        url: origin,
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

  for (const c of codes) {
    await db.execute(
      `INSERT INTO qr_codes (id, workspace_id, name, mode, qr_type, kind, payload, destination_url, slug, style_json, hosted_json, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [c.id, wsId, c.name, c.mode, c.qr_type, c.kind, c.payload, c.destination_url, c.slug, style, c.hosted_json, created, created],
    );
  }

  await db.execute("INSERT INTO smart_links (id, workspace_id, name, slug, destination_url, created_at) VALUES (?, ?, ?, ?, ?, ?)", [
    "lnk_demo_bio",
    wsId,
    "Harbor bio",
    "harbor",
    origin,
    created,
  ]);
  await db.execute("INSERT INTO smart_links (id, workspace_id, name, slug, destination_url, created_at) VALUES (?, ?, ?, ?, ?, ?)", [
    "lnk_demo_press",
    wsId,
    "Press kit",
    "press",
    `${origin}/pricing`,
    created,
  ]);

  await db.execute("INSERT INTO barcodes (id, workspace_id, name, format, value, created_at) VALUES (?, ?, ?, ?, ?, ?)", [
    "bar_demo_1",
    wsId,
    "House loaf",
    "EAN13",
    "5901234123457",
    created,
  ]);
  await db.execute("INSERT INTO barcodes (id, workspace_id, name, format, value, created_at) VALUES (?, ?, ?, ?, ?, ?)", [
    "bar_demo_2",
    wsId,
    "Kitchen crate",
    "CODE128",
    "HARBOR-CRATE-08",
    created,
  ]);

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
      await db.execute(
        `INSERT INTO scan_events (id, workspace_id, asset_type, asset_id, slug, occurred_at, device_type, os, browser, referrer, utm_source, utm_medium, utm_campaign, ip_hash)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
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
        ],
      );
    }
  }

  await db.execute("INSERT INTO webhooks (id, workspace_id, url, secret, events, created_at) VALUES (?, ?, ?, ?, ?, ?)", [
    "wh_demo",
    wsId,
    "https://example.com/qraft-webhook",
    "whsec_demo_qraft_signing_secret",
    "qrcode.scanned,link.clicked",
    created,
  ]);
}
