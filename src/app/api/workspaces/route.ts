import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { createTeamWorkspace, listWorkspaces } from "@/lib/workspace";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ items: await listWorkspaces(user.id) });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { name } = await req.json();
    const id = await createTeamWorkspace(user.id, name || "Team workspace");
    const res = NextResponse.json({ id });
    res.cookies.set("qraft_ws", id, { path: "/" });
    return res;
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to create workspace" }, { status: 400 });
  }
}
