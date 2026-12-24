import type { AnalyticsEvent, AnalyticsProps } from "./analytics";

function serverCommon(props: AnalyticsProps = {}): AnalyticsProps {
  return {
    product: "qraft",
    ...props,
  };
}

async function sendGa4(event: string, props: AnalyticsProps) {
  const measurementId = process.env.NEXT_PUBLIC_GA4_ID || process.env.GA4_MEASUREMENT_ID;
  const apiSecret = process.env.GA4_API_SECRET;
  if (!measurementId || !apiSecret) return;
  const clientId = String(props.anonymous_id || props.user_id || "server");
  await fetch(`https://www.google-analytics.com/mp/collect?measurement_id=${encodeURIComponent(measurementId)}&api_secret=${encodeURIComponent(apiSecret)}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      client_id: clientId,
      user_id: props.user_id || undefined,
      events: [{ name: event, params: props }],
    }),
  });
}

async function sendPosthog(event: string, props: AnalyticsProps) {
  const key = process.env.POSTHOG_API_KEY || process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) return;
  const host = (process.env.POSTHOG_HOST || process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com").replace(/\/$/, "");
  await fetch(`${host}/capture/`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      api_key: key,
      event,
      distinct_id: String(props.user_id || props.anonymous_id || "server"),
      properties: props,
    }),
  });
}

export async function trackServer(event: AnalyticsEvent | string, props: AnalyticsProps = {}) {
  if (!process.env.NEXT_PUBLIC_GA4_ID && !process.env.GA4_API_SECRET && !process.env.NEXT_PUBLIC_POSTHOG_KEY && !process.env.POSTHOG_API_KEY) {
    return { skipped: true };
  }
  const payload = serverCommon(props);
  try {
    await Promise.allSettled([sendGa4(event, payload), sendPosthog(event, payload)]);
    return { skipped: false };
  } catch {
    return { skipped: false, error: true };
  }
}
