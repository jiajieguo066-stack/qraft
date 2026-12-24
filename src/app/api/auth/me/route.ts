import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { countAssets, listWorkspaces, trialState } from "@/lib/workspace";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ user: null });
  const workspaces = await Promise.all(
    (await listWorkspaces(user.id)).map(async (ws) => ({
      ...ws,
      api_key: ws.api_key,
      counts: await countAssets(ws.id),
      trial: trialState(ws),
    })),
  );
  return NextResponse.json({ user, workspaces });
}
