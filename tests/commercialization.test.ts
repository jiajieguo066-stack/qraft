import fs from "fs";
import os from "os";
import path from "path";
import { afterEach, describe, expect, it } from "vitest";
import { ANALYTICS_EVENTS, track } from "../src/lib/analytics";
import { trackServer } from "../src/lib/analytics-server";
import { affiliateFromSearch, sanitizeAffiliateId } from "../src/lib/affiliate";
import { demoBillingAllowed, isProductionRuntime } from "../src/lib/billing";
import { schemaStatements } from "../src/lib/db/schema";
import { isPostgresUrl, toPostgresPlaceholders } from "../src/lib/db/sql";
import { resetDbForTests, queryOne } from "../src/lib/db";
import { listBarcodePseoPages, listQrPseoPages } from "../src/lib/pseo";
import { pseoPackSchema } from "../src/data/pseo/schema";
import qrPack from "../src/data/pseo/qr-pages.json";
import barcodePack from "../src/data/pseo/barcode-pages.json";
import { dueReminderDay, reminderStageForDay, runTrialReminders } from "../src/lib/trial-reminders";
import { handleStripeEvent } from "../src/lib/stripe-events";
import { registerUser } from "../src/lib/auth";
import { createPersonalWorkspace } from "../src/lib/workspace";
import { siteUrl } from "../src/lib/site-url";
import { sitemapIndexXml, qrSitemapXml } from "../src/lib/sitemap";
import type Stripe from "stripe";

const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
});

describe("site URL helper", () => {
  it("strips trailing slashes and falls back cleanly", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://qr.example.com///";
    expect(siteUrl()).toBe("https://qr.example.com");
    delete process.env.NEXT_PUBLIC_SITE_URL;
    expect(siteUrl()).toBe("https://qraft.app");
  });
});

describe("database adapter SQL layer", () => {
  it("detects Postgres URLs and converts placeholders", () => {
    expect(isPostgresUrl("postgres://user:pass@host/db")).toBe(true);
    expect(isPostgresUrl("postgresql://neon")).toBe(true);
    expect(isPostgresUrl("")).toBe(false);
    expect(toPostgresPlaceholders("SELECT * FROM users WHERE email = ? AND plan = ?")).toBe(
      "SELECT * FROM users WHERE email = $1 AND plan = $2",
    );
    expect(toPostgresPlaceholders("SELECT '?' as q, name FROM users WHERE id = ?")).toBe(
      "SELECT '?' as q, name FROM users WHERE id = $1",
    );
  });

  it("emits Postgres TIMESTAMPTZ schema and SQLite TEXT timestamps", () => {
    const pg = schemaStatements("postgres", 40).join("\n");
    const sqlite = schemaStatements("sqlite", 40).join("\n");
    expect(pg).toContain("TIMESTAMPTZ");
    expect(pg).toContain("stripe_webhook_events");
    expect(pg).toContain("affiliate_id");
    expect(pg).toContain("trial_reminder_stage");
    expect(sqlite).toContain("created_at TEXT NOT NULL");
    expect(sqlite).toContain("stripe_webhook_events");
  });
});

describe("pSEO JSON packs", () => {
  it("validates 30 QR pages and 10 barcode pages", () => {
    expect(pseoPackSchema.parse(qrPack).pages).toHaveLength(30);
    expect(pseoPackSchema.parse(barcodePack).pages).toHaveLength(10);
    expect(listQrPseoPages({ indexableOnly: true }).length).toBe(30);
    expect(listBarcodePseoPages({ indexableOnly: true }).length).toBe(10);
    expect(qrSitemapXml()).toContain("/qr-code-generator/wifi");
    expect(sitemapIndexXml()).toContain("/sitemaps/pseo-barcode.xml");
  });
});

describe("analytics wrapper", () => {
  it("defines the 31 spec events plus trial_reminder_sent and no-ops without keys", async () => {
    const specEvents = [
      "tool_started",
      "tool_completed",
      "tool_failed",
      "tool_result_shared",
      "tool_cta_clicked",
      "demo_chat_message_sent",
      "qr_generated",
      "qr_scan_check_completed",
      "qr_downloaded",
      "sign_up_started",
      "sign_up_completed",
      "activation_completed",
      "integration_connected",
      "embed_installed",
      "pricing_viewed",
      "paywall_viewed",
      "checkout_started",
      "purchase_completed",
      "subscription_cancelled",
      "trial_started",
      "trial_expiring_notice_shown",
      "trial_expired",
      "dynamic_qr_deactivated",
      "widget_loaded",
      "badge_impression",
      "badge_clicked",
      "branding_addon_viewed",
      "branding_addon_purchased",
      "whitelabel_plan_purchased",
      "agency_calculator_used",
      "affiliate_link_landed",
    ];
    expect(specEvents).toHaveLength(31);
    for (const event of specEvents) {
      expect(ANALYTICS_EVENTS).toContain(event);
    }
    expect(() => track("qr_generated", { code_type: "wifi" })).not.toThrow();
    delete process.env.NEXT_PUBLIC_GA4_ID;
    delete process.env.GA4_API_SECRET;
    delete process.env.NEXT_PUBLIC_POSTHOG_KEY;
    delete process.env.POSTHOG_API_KEY;
    await expect(trackServer("purchase_completed", { transaction_id: "cs_test" })).resolves.toEqual({ skipped: true });
  });
});

describe("affiliate helpers", () => {
  it("reads ref/via and ignores widget", () => {
    expect(affiliateFromSearch("?ref=abc")).toBe("abc");
    expect(affiliateFromSearch("?via=partner")).toBe("partner");
    expect(sanitizeAffiliateId("widget")).toBeNull();
  });
});

describe("production billing guard", () => {
  it("disables demo upgrades in production", () => {
    process.env.NODE_ENV = "production";
    expect(isProductionRuntime()).toBe(true);
    expect(demoBillingAllowed()).toBe(false);
    process.env.NODE_ENV = "test";
    delete process.env.VERCEL;
    expect(demoBillingAllowed()).toBe(true);
  });
});

describe("SQLite persistence, trials, and Stripe idempotency", () => {
  it("registers users, runs trial reminders idempotently, and ignores duplicate webhooks", async () => {
    const dbPath = path.join(os.tmpdir(), `qraft-unit-${Date.now()}.sqlite`);
    await resetDbForTests(dbPath);
    const userId = await registerUser("trial@example.com", "password123", "Trial User", "aff_1");
    await createPersonalWorkspace(userId, "Personal");
    const user = await queryOne<{ affiliate_id: string }>("SELECT affiliate_id FROM users WHERE id = ?", [userId]);
    expect(user?.affiliate_id).toBe("aff_1");

    const started = new Date(Date.now() - 3 * 86400000 - 1000).toISOString();
    const { execute } = await import("../src/lib/db");
    await execute("UPDATE users SET trial_started_at = ?, trial_reminder_stage = 0, plan = 'free' WHERE id = ?", [started, userId]);
    expect(dueReminderDay(started)).toBe(3);
    expect(reminderStageForDay(3)).toBe(1);

    const first = await runTrialReminders();
    expect(first.processed).toBeGreaterThan(0);
    const after = await queryOne<{ trial_reminder_stage: number }>("SELECT trial_reminder_stage FROM users WHERE id = ?", [userId]);
    expect(after?.trial_reminder_stage).toBe(1);
    const second = await runTrialReminders();
    expect(second.results.find((row) => row.userId === userId)).toBeUndefined();

    const event = {
      id: "evt_test_1",
      type: "checkout.session.completed",
      data: {
        object: {
          id: "cs_test_1",
          mode: "subscription",
          customer: "cus_test",
          subscription: "sub_test",
          client_reference_id: userId,
          currency: "usd",
          metadata: {
            user_id: userId,
            workspaceId: "",
            affiliate_id: "aff_1",
            kind: "pro_month",
            plan: "pro",
            billing_period: "month",
          },
        },
      },
    } as unknown as Stripe.Event;

    const handled = await handleStripeEvent(event);
    expect(handled.duplicate).toBe(false);
    const upgraded = await queryOne<{ plan: string; stripe_customer_id: string }>("SELECT plan, stripe_customer_id FROM users WHERE id = ?", [userId]);
    expect(upgraded?.plan).toBe("pro");
    expect(upgraded?.stripe_customer_id).toBe("cus_test");

    const duplicate = await handleStripeEvent(event);
    expect(duplicate.duplicate).toBe(true);

    if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath);
  });
});
