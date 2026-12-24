export const AFFILIATE_COOKIE = "qraft_ref";
export const AFFILIATE_MAX_AGE = 90 * 86400;

export function sanitizeAffiliateId(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim().slice(0, 80);
  if (!trimmed || trimmed.toLowerCase() === "widget") return null;
  if (!/^[a-zA-Z0-9._:-]+$/.test(trimmed)) return null;
  return trimmed;
}

export function affiliateFromSearch(search: string | URLSearchParams): string | null {
  const params = typeof search === "string" ? new URLSearchParams(search.startsWith("?") ? search.slice(1) : search) : search;
  return sanitizeAffiliateId(params.get("ref") || params.get("via"));
}

export function readAffiliateCookie(cookieHeader: string | null | undefined): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(";").map((part) => part.trim());
  for (const part of parts) {
    if (part.startsWith(`${AFFILIATE_COOKIE}=`)) {
      return sanitizeAffiliateId(decodeURIComponent(part.slice(AFFILIATE_COOKIE.length + 1)));
    }
  }
  return null;
}

export function affiliateCookieHeader(code: string, secure = false) {
  const safe = sanitizeAffiliateId(code);
  if (!safe) return null;
  return `${AFFILIATE_COOKIE}=${encodeURIComponent(safe)}; Max-Age=${AFFILIATE_MAX_AGE}; Path=/; SameSite=Lax${secure ? "; Secure" : ""}`;
}
