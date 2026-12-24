import type { QrTypeId } from "@/config/brand";

export type QrFields = Record<string, string>;

export function isDynamicType(type: QrTypeId | string): boolean {
  return ![
    "wifi",
    "text",
    "email",
    "sms",
    "phone",
    "crypto",
    "whatsapp",
    "location",
  ].includes(type);
}

export function encodeStaticPayload(type: string, fields: QrFields): string {
  switch (type) {
    case "wifi": {
      const enc = fields.encryption || "WPA";
      const hidden = fields.hidden === "true" ? "true" : "false";
      return `WIFI:T:${enc};S:${escapeWifi(fields.ssid || "")};P:${escapeWifi(fields.password || "")};H:${hidden};;`;
    }
    case "vcard":
      return [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `N:${fields.lastName || ""};${fields.firstName || ""};;;`,
        `FN:${[fields.firstName, fields.lastName].filter(Boolean).join(" ")}`,
        fields.org ? `ORG:${fields.org}` : "",
        fields.title ? `TITLE:${fields.title}` : "",
        fields.phone ? `TEL:${fields.phone}` : "",
        fields.email ? `EMAIL:${fields.email}` : "",
        fields.url ? `URL:${fields.url}` : "",
        fields.address ? `ADR:;;${fields.address};;;;` : "",
        "END:VCARD",
      ]
        .filter(Boolean)
        .join("\n");
    case "email": {
      const params = new URLSearchParams();
      if (fields.subject) params.set("subject", fields.subject);
      if (fields.body) params.set("body", fields.body);
      const q = params.toString();
      return `mailto:${fields.email || ""}${q ? `?${q}` : ""}`;
    }
    case "sms":
      return `SMSTO:${fields.phone || ""}:${fields.message || ""}`;
    case "phone":
      return `tel:${fields.phone || ""}`;
    case "event":
      return [
        "BEGIN:VEVENT",
        `SUMMARY:${fields.title || "Event"}`,
        fields.location ? `LOCATION:${fields.location}` : "",
        fields.start ? `DTSTART:${toIcs(fields.start)}` : "",
        fields.end ? `DTEND:${toIcs(fields.end)}` : "",
        fields.description ? `DESCRIPTION:${fields.description}` : "",
        "END:VEVENT",
      ]
        .filter(Boolean)
        .join("\n");
    case "crypto": {
      const coin = (fields.coin || "bitcoin").toLowerCase();
      const address = fields.address || "";
      const amount = fields.amount ? `?amount=${encodeURIComponent(fields.amount)}` : "";
      return `${coin}:${address}${amount}`;
    }
    case "whatsapp": {
      const phone = (fields.phone || "").replace(/[^\d]/g, "");
      const text = fields.message ? `?text=${encodeURIComponent(fields.message)}` : "";
      return `https://wa.me/${phone}${text}`;
    }
    case "location":
      return fields.url || `https://maps.google.com/?q=${encodeURIComponent(fields.query || fields.address || fields.location || "")}`;
    case "text":
    default:
      return fields.text || fields.url || "";
  }
}

export function destinationFromFields(type: string, fields: QrFields, origin: string, slug: string): string {
  switch (type) {
    case "url":
      return fields.url || origin;
    case "pdf":
      return fields.url || `${origin}/p/${slug}`;
    case "google-reviews":
      return fields.url || "https://search.google.com/local/writereview";
    case "whatsapp": {
      const phone = (fields.phone || "").replace(/[^\d]/g, "");
      const text = fields.message ? `?text=${encodeURIComponent(fields.message)}` : "";
      return `https://wa.me/${phone}${text}`;
    }
    case "instagram":
      return fields.url || `https://instagram.com/${(fields.handle || "").replace("@", "")}`;
    case "youtube":
      return fields.url || "https://youtube.com";
    case "location":
      return fields.url || `https://maps.google.com/?q=${encodeURIComponent(fields.query || fields.address || "")}`;
    case "restaurant-menu":
    case "coupon":
    case "feedback":
    case "gallery":
    case "smart-link":
    case "vcard":
    case "event":
      return fields.url || `${origin}/p/${slug}`;
    default:
      return fields.url || `${origin}/r/${slug}`;
  }
}

export function hostedTypes(): string[] {
  return ["restaurant-menu", "coupon", "feedback", "gallery", "smart-link", "vcard", "event"];
}

function escapeWifi(value: string) {
  return value.replace(/([\\;,:"])/g, "\\$1");
}

function toIcs(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value.replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
}

export function isSafeDestination(url: string): { ok: boolean; reason?: string } {
  const trimmed = url.trim();
  if (!trimmed) return { ok: false, reason: "Empty destination" };
  if (/^(javascript|data|vbscript):/i.test(trimmed)) {
    return { ok: false, reason: "Unsafe URL scheme blocked" };
  }
  try {
    if (/^https?:\/\//i.test(trimmed) || /^mailto:|^tel:|^sms:|^smsto:|^bitcoin:|^ethereum:/i.test(trimmed)) {
      if (/^https?:\/\//i.test(trimmed)) {
        const parsed = new URL(trimmed);
        const host = parsed.hostname.toLowerCase();
        if (host.includes("login-secure") || host.endsWith(".zip") || host.includes("xn--")) {
          return { ok: false, reason: "Lookalike or high-risk domain blocked" };
        }
      }
      return { ok: true };
    }
    if (trimmed.startsWith("/")) return { ok: true };
    return { ok: false, reason: "Destination must be a URL or supported scheme" };
  } catch {
    return { ok: false, reason: "Invalid URL" };
  }
}
