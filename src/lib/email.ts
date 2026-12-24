import { brand } from "@/config/brand";
import { absoluteUrl, siteUrl } from "./site-url";

export type TrialEmailDay = 0 | 3 | 5 | 6 | 7;

export type TrialEmailPayload = {
  to: string;
  name: string;
  day: TrialEmailDay;
  daysLeft: number;
  unsubscribeUrl: string;
  upgradeUrl: string;
  dashboardUrl?: string;
  workspaceName?: string;
  scanCount?: number;
  trialEndDate?: string;
};

export function renderTrialReminderEmail(payload: TrialEmailPayload) {
  const firstName = payload.name || "there";
  const workspace = payload.workspaceName || "your workspace";
  const dashboard = payload.dashboardUrl || absoluteUrl("/app");
  const scanCount = payload.scanCount ?? 0;
  const trialEnd = payload.trialEndDate || "the trial end date";
  const footer = `You're receiving this because you created a dynamic QR code in ${workspace}. Unsubscribe from trial reminders: ${payload.unsubscribeUrl}`;

  const templates: Record<TrialEmailDay, { subject: string; preview: string; body: string[] }> = {
    0: {
      subject: "Your dynamic QR code is live — here's how to get the most from your trial",
      preview: "Edit destinations anytime and watch your first scans come in.",
      body: [
        `Hi ${firstName},`,
        "",
        "Your first dynamic QR code is live, and your 7-day trial has started. Here's what you can do this week:",
        "",
        "1. Download and place your code. Export SVG or PDF for print, or PNG for screens.",
        "2. Change the destination anytime. Update the link behind your code without reprinting.",
        "3. Watch scans come in. Your dashboard shows scans by time, device and approximate location.",
        "",
        `Open your dashboard: ${dashboard}`,
        "",
        "Static QR codes, such as Wi-Fi and WhatsApp links, are always free and never expire.",
        "",
        "— The Qraft team",
      ],
    },
    3: {
      subject: `${scanCount} scans so far — see what's working`,
      preview: "Your scan analytics show which placements get attention.",
      body: [
        `Hi ${firstName},`,
        "",
        `You're halfway through your trial. So far, your dynamic codes have received ${scanCount} scans.`,
        "",
        "A few ways to learn more from your scans:",
        "- Compare placements. Create a separate dynamic code for each poster, package or flyer to see which one performs best.",
        "- Check timing. Look at when scans happen to plan promotions and staffing.",
        `- Improve the call to action. A short line like "Scan to see the menu" can increase scans.`,
        "",
        `View analytics: ${dashboard}`,
        "",
        "If you haven't placed your code yet, today is a good day to print a test copy and scan it with two different phones.",
        "",
        "— The Qraft team",
      ],
    },
    5: {
      subject: "2 days left in your Qraft trial",
      preview: `Keep your dynamic QR codes active after ${trialEnd}.`,
      body: [
        `Hi ${firstName},`,
        "",
        `Your dynamic QR trial ends on ${trialEnd}, two days from now.`,
        "",
        "If you upgrade before then, your dynamic QR codes and smart links keep working without interruption, and your scan history stays in your dashboard.",
        "",
        "- Pro: $9.99/month or $79/year",
        "- Business: $24.99/month or $199/year",
        "",
        `Upgrade: ${payload.upgradeUrl}`,
        "",
        "Your static QR codes are not affected by the trial and keep working either way.",
        "",
        "— The Qraft team",
      ],
    },
    6: {
      subject: "24 hours left: keep your dynamic QR codes working",
      preview: "After the trial, dynamic codes pause until you upgrade.",
      body: [
        `Hi ${firstName},`,
        "",
        `Your trial ends tomorrow, ${trialEnd}.`,
        "",
        "If the trial ends without an upgrade, anyone who scans your dynamic QR codes will see a paused page instead of your destination. Your codes and data are kept, and upgrading restores them.",
        "",
        `Upgrade now to keep everything running: ${payload.upgradeUrl}`,
        "",
        "Questions? Reply to this email and we'll help.",
        "",
        "— The Qraft team",
      ],
    },
    7: {
      subject: "Your dynamic QR codes are paused — restore them in one click",
      preview: "Your codes and data are saved. Upgrade to reactivate redirects.",
      body: [
        `Hi ${firstName},`,
        "",
        "Your 7-day trial has ended, so your dynamic QR codes and smart links are paused. Nothing has been deleted: your designs, destinations and scan history are saved.",
        "",
        `Restore your dynamic codes: ${payload.upgradeUrl}`,
        "",
        "Pro is $9.99/month or $79/year. Static QR codes continue to work for free.",
        "",
        "If Qraft isn't the right fit right now, we'd appreciate hearing why. Just reply to this email.",
        "",
        "— The Qraft team",
      ],
    },
  };

  const chosen = templates[payload.day];
  const text = [...chosen.body, "", footer, "", `${brand.name} · ${siteUrl()}`].join("\n");
  const html = `<!doctype html><html><body style="font-family:sans-serif;line-height:1.5;color:#1d2433">
    <p style="display:none">${escapeHtml(chosen.preview)}</p>
    ${chosen.body.map((line) => (line ? `<p>${escapeHtml(line)}</p>` : "")).join("\n")}
    <p style="font-size:12px;color:#667085">${escapeHtml(footer)}</p>
    <p>${brand.name} · <a href="${siteUrl()}">${siteUrl()}</a></p>
  </body></html>`;
  return { subject: chosen.subject, preview: chosen.preview, text, html, from: process.env.EMAIL_FROM || `${brand.name} <${brand.supportEmail}>` };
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
  return absoluteUrl("/app/billing");
}

export function trialDashboardUrl() {
  return absoluteUrl("/app");
}

export function trialUnsubscribeUrl(userId: string) {
  return absoluteUrl(`/app/settings?unsubscribe=trial&uid=${encodeURIComponent(userId)}`);
}
