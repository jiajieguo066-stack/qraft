import { NextResponse } from "next/server";
import { brand } from "@/config/brand";
import { createSession, loginUser, SESSION_COOKIE } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function POST() {
  await getDb();
  const userId = await loginUser(brand.demoEmail, brand.demoPassword);
  const session = await createSession(userId);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, session.token, { httpOnly: true, path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 30 });
  return res;
}
