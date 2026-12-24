import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getWorkspaceForUser } from "@/lib/workspace";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await req.json();
  const ws = await getWorkspaceForUser(user.id, id);
  if (!ws || ws.id !== id) return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set("qraft_ws", id, { path: "/" });
  return res;
}
