import { NextResponse } from "next/server";
import { createSession, registerUser, SESSION_COOKIE } from "@/lib/auth";
import { createPersonalWorkspace } from "@/lib/workspace";

export async function POST(req: Request) {
  try {
    const { email, password, name } = await req.json();
    if (!email || !password) return NextResponse.json({ error: "Email and password required" }, { status: 400 });
    const userId = registerUser(email, password, name || "Studio");
    createPersonalWorkspace(userId, "Personal");
    const session = createSession(userId);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE, session.token, { httpOnly: true, path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 30 });
    return res;
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Register failed" }, { status: 400 });
  }
}
