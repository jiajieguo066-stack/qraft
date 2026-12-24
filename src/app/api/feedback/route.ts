import { NextResponse } from "next/server";
import { execute, newId, nowUtc } from "@/lib/db";

export async function POST(req: Request) {
  const { qrId, rating, message } = await req.json();
  await execute("INSERT INTO feedback (id, qr_id, rating, message, created_at) VALUES (?, ?, ?, ?, ?)", [
    newId("fb_"),
    qrId,
    rating || null,
    message || "",
    nowUtc(),
  ]);
  return NextResponse.json({ ok: true });
}
