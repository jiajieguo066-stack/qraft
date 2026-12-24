import { brand } from "@/config/brand";
import { absoluteUrl, siteUrl } from "./site-url";

export type TrialEmailPayload = {
  to: string;
  name: string;
  day: 3 | 5 | 6 | 7;
  daysLeft: number;
  unsubscribeUrl: string;
  upgradeUrl: string;
};

export function renderTrialReminderEmail(payload: TrialEmailPayload) {
  const subject =
    payload.day === 7
      ? `Your ${brand.name} dynamic QR trial ends today`
      : `Your ${brand.name} dynamic QR trial: ${payload.daysLeft} day${payload.daysLeft === 1 ? "" : "s"} left`;
  const text = [
    `Hi ${payload.name},`,
    "",
    payload.day === 7
      ? `Your 7-day dynamic QR trial ends today. Upgrade to keep short links and scan analytics live.`
      : `Your dynamic QR trial is on day ${payload.day}. You have ${payload.daysLeft} day${payload.daysLeft === 1 ? "" : "s"} left.`,
    "",
    `Upgrade: ${payload.upgradeUrl}`,
    `Manage reminders: ${payload.unsubscribeUrl}`,
    "",
    `Static QR codes stay free and never expire.`,
    "",
    `${brand.name} · ${siteUrl()}`,
  ].join("\n");
  const html = `<!doctype html><html><body style="font-family:sans-serif;line-height:1.5;color:#1d2433">
    <p>Hi ${escapeHtml(payload.name)},</p>
    <p>${
      payload.day === 7
        ? `Your 7-day dynamic QR trial ends today. Upgrade to keep short links and scan analytics live.`
        : `Your dynamic QR trial is on day ${payload.day}. You have ${payload.daysLeft} day${payload.daysLeft === 1 ? "" : "s"} left.`
    }</p>
    <p><a href="${payload.upgradeUrl}">Upgrade to Pro</a></p>
    <p style="font-size:12px;color:#667085">Static QR codes stay free and never expire. <a href="${payload.unsubscribeUrl}">Unsubscribe from trial reminders</a>.</p>
    <p>${brand.name} · <a href="${siteUrl()}">${siteUrl()}</a></p>
  </body></html>`;
  return { subject, text, html, from: process.env.EMAIL_FROM || `${brand.name} <${brand.supportEmail}>` };
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}

export async function sendTransactionalEmail(opts: { to: string; subject: string; text: string; html: string; from: string }) {
  if (process.env.RESEND_API_KEY) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from: opts.from,
        to: [opts.to],
        subject: opts.subject,
        text: opts.text,
        html: opts.html,
      }),
    });
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Resend failed: ${res.status} ${body}`);
    }
    return { provider: "resend" as const, dryRun: false };
  }

  if (process.env.SMTP_URL) {
    console.info("[qraft:email:smtp-configured]", { to: opts.to, subject: opts.subject, smtp: "SMTP_URL is set; delivery hook reserved" });
  }

  console.info("[qraft:email:dry-run]", { to: opts.to, subject: opts.subject, text: opts.text });
  return { provider: "dry-run" as const, dryRun: true };
}

export function trialUpgradeUrl() {
  return absoluteUrl("/pricing");
}

export function trialUnsubscribeUrl(userId: string) {
  return absoluteUrl(`/app/settings?unsubscribe=trial&uid=${encodeURIComponent(userId)}`);
}
