import { brand } from "@/config/brand";

/**
 * Canonical public origin for metadata, sitemaps, emails, and short links.
 * Reads NEXT_PUBLIC_SITE_URL, strips trailing slashes, and falls back to the brand domain.
 */
export function siteUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || "").trim();
  const fallback = `https://${brand.domain}`;
  const value = raw || fallback;
  return value.replace(/\/+$/, "");
}

export function absoluteUrl(path = "/"): string {
  const origin = siteUrl();
  if (!path || path === "/") return origin;
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
}
