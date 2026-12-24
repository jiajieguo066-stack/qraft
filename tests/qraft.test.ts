import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { decodePixels } from "../src/lib/qr/decode";
import { renderQr } from "../src/lib/qr/render";
import { encodeStaticPayload } from "../src/lib/qr/payload";
import { DEMO_API_KEY } from "../src/lib/seed";
import { BASE, demoCookie, startServer, stopServer } from "./helpers";

describe("Qraft core", () => {
  it("generates a scannable custom QR", () => {
    const payload = encodeStaticPayload("wifi", { ssid: "HarborGuest", password: "rye-and-salt", encryption: "WPA" });
    const rendered = renderQr(payload, { dots: "rounded", eyes: "rounded", ecc: "H", frame: false, caption: "" }, 512);
    expect(decodePixels(rendered.pixels, rendered.width, rendered.height)).toBe(payload);
    expect(rendered.svg).toContain("<svg");
    expect(rendered.pngDataUrl.startsWith("data:image/png")).toBe(true);
  });

  it("generates a scannable AI art QR fallback", () => {
    const payload = "https://example.com/studio";
    const rendered = renderQr(payload, { aiStyle: "bauhaus", ecc: "H", frame: false, caption: "", fg: "#111111", bg: "#F4F0E6" }, 512);
    expect(decodePixels(rendered.pixels, rendered.width, rendered.height)).toBe(payload);
  });
});

describe("Qraft HTTP", () => {
  beforeAll(async () => {
    await startServer();
  }, 180000);

  afterAll(async () => {
    await stopServer();
  });

  it("records a scan and redirects /r/:slug with noindex", async () => {
    const res = await fetch(`${BASE}/r/studio?utm_source=test`, {
      redirect: "manual",
      headers: { "user-agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" },
    });
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toMatch(/localhost:3456\/?$/);
    expect(res.headers.get("x-robots-tag")).toMatch(/noindex/i);

    const cookie = await demoCookie();
    const analytics = await fetch(`${BASE}/api/analytics`, { headers: { cookie } });
    const data = await analytics.json();
    expect(data.total).toBeGreaterThan(0);
    expect(data.byUtm.test).toBeGreaterThan(0);
  });

  it("serves hosted restaurant and vcard pages", async () => {
    const menu = await fetch(`${BASE}/p/menu`);
    expect(menu.status).toBe(200);
    expect(await menu.text()).toContain("Harbor");
    const card = await fetch(`${BASE}/p/mira`);
    expect(card.status).toBe(200);
    expect(await card.text()).toContain("Mira");
  });

  it("meters API credits on /api/v1/qrcode", async () => {
    const first = await fetch(`${BASE}/api/v1/qrcode`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${DEMO_API_KEY}` },
      body: JSON.stringify({ data: "https://example.com/studio", mode: "custom", format: "svg" }),
    });
    const body = await first.json();
    expect(first.status).toBe(200);
    expect(body.creditsCharged).toBe(2);
    expect(body.creditsRemaining).toBe(38);
    expect(body.svg).toContain("<svg");

    const art = await fetch(`${BASE}/api/v1/qrcode`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${DEMO_API_KEY}` },
      body: JSON.stringify({ data: "https://example.com/studio", mode: "ai", format: "png" }),
    });
    const artBody = await art.json();
    expect(artBody.creditsCharged).toBe(12);
    expect(artBody.dataUrl.startsWith("data:image/png")).toBe(true);
  });

  it("serves programmatic SEO routes, sharded sitemaps, robots, and llms.txt", async () => {
    const page = await fetch(`${BASE}/qr-code-generator/wifi`);
    expect(page.status).toBe(200);
    const html = await page.text();
    expect(html).toContain("WiFi");
    expect(html).toContain("FAQPage");
    expect(html).toContain("BreadcrumbList");
    expect(html).toContain("Organization");
    expect(html).toContain("Product");
    expect(html).toContain("A WiFi QR code stores a network name");
    expect(html).toContain("How to Create");

    const barcode = await fetch(`${BASE}/barcode-generator/ean-13`);
    expect(barcode.status).toBe(200);
    expect(await barcode.text()).toContain("EAN-13");

    const isbn = await fetch(`${BASE}/barcode-generator/isbn`);
    expect(isbn.status).toBe(200);
    expect(await isbn.text()).toContain("ISBN");

    const preview = await fetch(`${BASE}/api/public/barcode`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ slug: "gs1-128", format: "gs1-128", bcid: "gs1-128", value: "(01)09501101530003(17)271231" }),
    });
    expect(preview.status).toBe(200);
    expect((await preview.json()).svg).toContain("<svg");

    const localized = await fetch(`${BASE}/es/qr-code-generator/wifi`);
    expect(localized.status).toBe(200);
    expect(await localized.text()).toContain("WiFi");

    const sitemap = await fetch(`${BASE}/sitemap.xml`);
    expect(sitemap.status).toBe(200);
    const xml = await sitemap.text();
    expect(xml).toContain("<sitemapindex");
    expect(xml).toContain("/sitemaps/core.xml");
    expect(xml).toContain("/sitemaps/pseo-qr.xml");
    expect(xml).toContain("/sitemaps/pseo-barcode.xml");

    const qrShard = await fetch(`${BASE}/sitemaps/pseo-qr.xml`);
    expect(qrShard.status).toBe(200);
    const qrXml = await qrShard.text();
    expect(qrXml).toContain("/qr-code-generator/wifi");
    expect(qrXml).toContain("hreflang");
    expect(qrXml).toContain("<lastmod>");

    const coreShard = await fetch(`${BASE}/sitemaps/core.xml`);
    expect(await coreShard.text()).toContain("/pricing");

    const robots = await fetch(`${BASE}/robots.txt`);
    expect(robots.status).toBe(200);
    const robotsTxt = await robots.text();
    expect(robotsTxt).toContain("Disallow: /r/");
    expect(robotsTxt).toContain("Disallow: /app/");
    expect(robotsTxt).toContain("Disallow: /api/");

    const llms = await fetch(`${BASE}/llms.txt`);
    expect(llms.status).toBe(200);
    expect(await llms.text()).toContain("Qraft");

    const llmsFull = await fetch(`${BASE}/llms-full.txt`);
    expect(llmsFull.status).toBe(200);
    const llmsFullText = await llmsFull.text();
    expect(llmsFullText).toContain("Pricing");
    expect(llmsFullText).toContain("/affiliates");
    expect(llmsFullText).not.toContain("{{SITE_URL}}");

    const aliasMenu = await fetch(`${BASE}/qr-code-generator/restaurant-menu`, { redirect: "manual" });
    expect(aliasMenu.status).toBe(301);
    expect(aliasMenu.headers.get("location")).toMatch(/\/qr-code-generator\/menu$/);

    const aliasReview = await fetch(`${BASE}/qr-code-generator/google-reviews`, { redirect: "manual" });
    expect(aliasReview.status).toBe(301);
    expect(aliasReview.headers.get("location")).toMatch(/\/qr-code-generator\/google-review$/);

    const affiliates = await fetch(`${BASE}/affiliates`);
    expect(affiliates.status).toBe(200);
    expect(await affiliates.text()).toContain("25%");

    const agencies = await fetch(`${BASE}/agencies`);
    expect(agencies.status).toBe(200);
    expect(await agencies.text()).toContain("White-label");
  });

  it("rejects keyless demo checkout in production", async () => {
    const cookie = await demoCookie();
    const res = await fetch(`${BASE}/api/billing/checkout`, {
      method: "POST",
      headers: { "content-type": "application/json", cookie },
      body: JSON.stringify({ kind: "pro_year", currency: "EUR", taxId: "DE123" }),
    });
    expect(res.status).toBe(403);
    const data = await res.json();
    expect(data.error).toMatch(/production|Stripe/i);
  });

  it("captures affiliate ref cookies for 90 days", async () => {
    const res = await fetch(`${BASE}/pricing?ref=partner42`, { redirect: "manual" });
    const cookie = res.headers.get("set-cookie") || "";
    expect(cookie).toContain("qraft_ref=partner42");
    expect(cookie.toLowerCase()).toContain("max-age=7776000");
  });

  it("protects the trial reminder cron", async () => {
    const denied = await fetch(`${BASE}/api/cron/trial-reminders`, { method: "POST" });
    expect(denied.status).toBe(401);
  });
});
