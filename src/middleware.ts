import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { AFFILIATE_COOKIE, AFFILIATE_MAX_AGE, affiliateFromSearch, sanitizeAffiliateId } from "@/lib/affiliate";

const locales = ["es", "fr", "de", "ja", "zh"];

export function middleware(req: NextRequest) {
  const maybe = req.nextUrl.pathname.split("/")[1];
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
