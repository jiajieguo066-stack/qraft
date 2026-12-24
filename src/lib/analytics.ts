export const ANALYTICS_EVENTS = [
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
  "trial_reminder_sent",
] as const;

export type AnalyticsEvent = (typeof ANALYTICS_EVENTS)[number];

export type AnalyticsProps = Record<string, string | number | boolean | null | undefined>;

const ANON_KEY = "qraft_anon_id";

function isBrowser() {
  return typeof window !== "undefined";
}

export function analyticsEnabled() {
  return Boolean(process.env.NEXT_PUBLIC_GA4_ID || process.env.NEXT_PUBLIC_POSTHOG_KEY);
}

export function getAnonymousId(): string {
  if (!isBrowser()) return "server";
  const existing = localStorage.getItem(ANON_KEY);
  if (existing) return existing;
  const id = crypto.randomUUID();
  localStorage.setItem(ANON_KEY, id);
  return id;
}

function commonProps(extra: AnalyticsProps = {}): AnalyticsProps {
  if (!isBrowser()) {
    return { product: "qraft", ...extra };
  }
  const params = new URLSearchParams(window.location.search);
  const path = window.location.pathname;
  const locale = path.split("/").filter(Boolean)[0];
  const knownLocales = ["es", "fr", "de", "ja", "zh"];
  return {
    product: "qraft",
    locale: knownLocales.includes(locale) ? locale : "en",
    page_type: path.includes("/qr-code-generator/")
      ? "pseo_qr"
      : path.includes("/barcode-generator/")
        ? "pseo_barcode"
        : path.startsWith("/app")
          ? "app"
          : "marketing",
    page_slug: path,
    anonymous_id: getAnonymousId(),
    affiliate_id: readCookie("qraft_ref") || undefined,
    utm_source: params.get("utm_source") || undefined,
    utm_medium: params.get("utm_medium") || undefined,
    utm_campaign: params.get("utm_campaign") || undefined,
    device_type: window.innerWidth < 768 ? "mobile" : "desktop",
    ...extra,
  };
}

function readCookie(name: string) {
  const match = document.cookie.split("; ").find((part) => part.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : null;
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
    posthog?: {
      capture: (event: string, props?: AnalyticsProps) => void;
      identify: (id: string, props?: AnalyticsProps) => void;
    };
  }
}

export function track(event: AnalyticsEvent | string, props: AnalyticsProps = {}) {
  if (!isBrowser()) return;
  if (!analyticsEnabled()) return;
  const payload = commonProps(props);
  try {
    if (process.env.NEXT_PUBLIC_GA4_ID && typeof window.gtag === "function") {
      window.gtag("event", event, payload);
    }
    if (process.env.NEXT_PUBLIC_POSTHOG_KEY && window.posthog?.capture) {
      window.posthog.capture(event, payload);
    }
  } catch {
    // Analytics must never break the product UI.
  }
}

export function identifyUser(userId: string, props: AnalyticsProps = {}) {
  if (!isBrowser() || !analyticsEnabled()) return;
  try {
    if (process.env.NEXT_PUBLIC_GA4_ID && typeof window.gtag === "function") {
      window.gtag("set", { user_id: userId });
    }
    window.posthog?.identify(userId, { anonymous_id: getAnonymousId(), ...props });
  } catch {
    // no-op
  }
}

export function loadAnalyticsScripts() {
  if (!isBrowser() || !analyticsEnabled()) return;
  const gaId = process.env.NEXT_PUBLIC_GA4_ID;
  if (gaId && !document.getElementById("qraft-ga4")) {
    const script = document.createElement("script");
    script.id = "qraft-ga4";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(script);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer!.push(args);
    };
    window.gtag("js", new Date());
    window.gtag("config", gaId, { send_page_view: true });
  }

  const phKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  const phHost = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com";
  if (phKey && !document.getElementById("qraft-posthog")) {
    const script = document.createElement("script");
    script.id = "qraft-posthog";
    script.async = true;
    script.src = `${phHost.replace(/\/$/, "")}/static/array.js`;
    script.onload = () => {
      const posthog = (window as unknown as { posthog?: { init: (key: string, opts: Record<string, unknown>) => void } }).posthog;
      posthog?.init(phKey, { api_host: phHost, capture_pageview: true });
    };
    document.head.appendChild(script);
  }
}
