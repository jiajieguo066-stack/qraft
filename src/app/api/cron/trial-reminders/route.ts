import { NextResponse } from "next/server";
import { cronAuthorized, runTrialReminders } from "@/lib/trial-reminders";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!cronAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const result = await runTrialReminders();
  return NextResponse.json({ ok: true, ...result });
}
