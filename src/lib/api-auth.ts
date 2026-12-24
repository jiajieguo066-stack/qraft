import { cookies } from "next/headers";
import { SESSION_COOKIE, userFromToken } from "./auth";
import { getWorkspaceForUser, type Workspace } from "./workspace";

export async function requireWorkspace(workspaceId?: string | null) {
  const jar = await cookies();
  const user = await userFromToken(jar.get(SESSION_COOKIE)?.value);
  if (!user) return { error: Response.json({ error: "Unauthorized" }, { status: 401 }) };
  const workspace = await getWorkspaceForUser(user.id, workspaceId || jar.get("qraft_ws")?.value);
  if (!workspace) return { error: Response.json({ error: "No workspace" }, { status: 400 }) };
  return { user, workspace };
}

export function jsonError(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

export type Authed = { user: { id: string; email: string; name: string }; workspace: Workspace };
