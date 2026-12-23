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
    const payload = "https://qraft.app";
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

  it("records a scan and redirects /r/:slug", async () => {
    const res = await fetch(`${BASE}/r/studio?utm_source=test`, {
      redirect: "manual",
      headers: { "user-agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" },
    });
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toMatch(/localhost:3456\/?$/);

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
      body: JSON.stringify({ data: "https://qraft.app", mode: "custom", format: "svg" }),
    });
    const body = await first.json();
    expect(first.status).toBe(200);
    expect(body.creditsCharged).toBe(2);
    expect(body.creditsRemaining).toBe(38);
    expect(body.svg).toContain("<svg");

    const art = await fetch(`${BASE}/api/v1/qrcode`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${DEMO_API_KEY}` },
      body: JSON.stringify({ data: "https://qraft.app", mode: "ai", format: "png" }),
    });
    const artBody = await art.json();
    expect(artBody.creditsCharged).toBe(12);
    expect(artBody.dataUrl.startsWith("data:image/png")).toBe(true);
  });

  it("serves programmatic SEO routes and sitemap", async () => {
    const page = await fetch(`${BASE}/qr-code-generator/wifi`);
    expect(page.status).toBe(200);
    const html = await page.text();
    expect(html).toContain("WiFi");
    expect(html).toContain("FAQPage");

    const localized = await fetch(`${BASE}/es/qr-code-generator/wifi`);
    expect(localized.status).toBe(200);
    expect(await localized.text()).toContain("WiFi");

    const sitemap = await fetch(`${BASE}/sitemap.xml`);
    expect(sitemap.status).toBe(200);
    const xml = await sitemap.text();
    expect(xml).toContain("/qr-code-generator/wifi");
    expect(xml).toContain("/pricing");

    const robots = await fetch(`${BASE}/robots.txt`);
    expect(robots.status).toBe(200);
  });

  it("supports demo billing checkout", async () => {
    const cookie = await demoCookie();
    const res = await fetch(`${BASE}/api/billing/checkout`, {
      method: "POST",
      headers: { "content-type": "application/json", cookie },
      body: JSON.stringify({ kind: "premium_year", currency: "EUR", taxId: "DE123" }),
    });
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.demo).toBe(true);

    const status = await fetch(`${BASE}/api/billing/status`, { headers: { cookie } });
    const body = await status.json();
    expect(body.plan).toBe("premium");
  });
});
