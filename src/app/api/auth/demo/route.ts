import { NextResponse } from "next/server";
import { brand } from "@/config/brand";
import { createSession, loginUser, SESSION_COOKIE } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function POST() {
  getDb();
  const userId = loginUser(brand.demoEmail, brand.demoPassword);
  const session = createSession(userId);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, session.token, { httpOnly: true, path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 30 });
  return res;
}
