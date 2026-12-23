import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const locales = ["es", "fr", "de", "ja", "zh"];

export function middleware(req: NextRequest) {
  const maybe = req.nextUrl.pathname.split("/")[1];
  const res = NextResponse.next();
  if (locales.includes(maybe)) {
    res.cookies.set("qraft_lang", maybe, { path: "/" });
  }
  return res;
}

export const config = {
  matcher: ["/((?!_next|api|favicon.ico|.*\\..*).*)"],
};
