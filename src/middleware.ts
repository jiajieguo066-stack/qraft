import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { AFFILIATE_COOKIE, AFFILIATE_MAX_AGE, affiliateFromSearch, sanitizeAffiliateId } from "@/lib/affiliate";

const locales = ["es", "fr", "de", "ja", "zh"];

const aliasRedirects: Record<string, string> = {
  "/qr-code-generator/restaurant-menu": "/qr-code-generator/menu",
  "/qr-code-generator/google-reviews": "/qr-code-generator/google-review",
};

export function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname;
  const localePrefix = locales.find((locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`));
  const unprefixed = localePrefix ? pathname.slice(localePrefix.length + 1) || "/" : pathname;
  const aliasTarget = aliasRedirects[unprefixed];
  if (aliasTarget) {
    const dest = localePrefix ? `/${localePrefix}${aliasTarget}` : aliasTarget;
    return NextResponse.redirect(new URL(dest, req.url), 301);
  }

  const maybe = pathname.split("/")[1];
  const res = NextResponse.next();
  if (locales.includes(maybe)) {
    res.cookies.set("qraft_lang", maybe, { path: "/" });
  }

  const incoming = affiliateFromSearch(req.nextUrl.searchParams);
  if (incoming) {
    res.cookies.set(AFFILIATE_COOKIE, incoming, {
      path: "/",
      maxAge: AFFILIATE_MAX_AGE,
      sameSite: "lax",
      secure: req.nextUrl.protocol === "https:",
    });
  } else {
    const existing = sanitizeAffiliateId(req.cookies.get(AFFILIATE_COOKIE)?.value);
    if (existing) {
      res.cookies.set(AFFILIATE_COOKIE, existing, {
        path: "/",
        maxAge: AFFILIATE_MAX_AGE,
        sameSite: "lax",
        secure: req.nextUrl.protocol === "https:",
      });
    }
  }
  return res;
}

export const config = {
  matcher: ["/((?!_next|api|favicon.ico|.*\\..*).*)"],
};
