import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { AFFILIATE_COOKIE, sanitizeAffiliateId } from "@/lib/affiliate";
import { createSession, registerUser, SESSION_COOKIE } from "@/lib/auth";
import { trackServer } from "@/lib/analytics-server";
import { createPersonalWorkspace } from "@/lib/workspace";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password, name } = body;
    if (!email || !password) return NextResponse.json({ error: "Email and password required" }, { status: 400 });
    const jar = await cookies();
    const affiliateId = sanitizeAffiliateId(body.affiliate_id || jar.get(AFFILIATE_COOKIE)?.value);
    const userId = await registerUser(email, password, name || "Studio", affiliateId);
    await createPersonalWorkspace(userId, "Personal");
    const session = await createSession(userId);
    await trackServer("sign_up_completed", {
      method: "email",
      user_id: userId,
      affiliate_id: affiliateId,
    });
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE, session.token, { httpOnly: true, path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 30 });
    return res;
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Register failed" }, { status: 400 });
  }
}
