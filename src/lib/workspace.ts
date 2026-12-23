import { brand } from "@/config/brand";
import { getDb, newApiKey, newId, nowUtc } from "./db";

export type Workspace = {
  id: string;
  owner_id: string;
  name: string;
  kind: string;
  plan: string;
  billing_interval: string | null;
  trial_started_at: string | null;
  trial_ends_at: string | null;
  api_credits: number;
  api_key: string;
  custom_domain: string | null;
  custom_domain_verified: number;
  timezone: string;
  currency: string;
  tax_id: string | null;
  locale: string;
  created_at: string;
};

export function createPersonalWorkspace(userId: string, name: string) {
  const db = getDb();
  const id = newId("ws_");
  db.prepare(
    `INSERT INTO workspaces (id, owner_id, name, kind, plan, api_credits, api_key, created_at)
     VALUES (?, ?, ?, 'personal', 'free', ?, ?, ?)`,
  ).run(id, userId, name, brand.starterApiCredits, newApiKey(), nowUtc());
  db.prepare("INSERT INTO workspace_members (workspace_id, user_id, role) VALUES (?, ?, 'owner')").run(id, userId);
  return id;
}

export function listWorkspaces(userId: string): Workspace[] {
  return getDb()
    .prepare(
      `SELECT w.* FROM workspaces w
       JOIN workspace_members m ON m.workspace_id = w.id
       WHERE m.user_id = ?
       ORDER BY w.kind = 'personal' DESC, w.created_at ASC`,
    )
    .all(userId) as Workspace[];
}

export function getWorkspaceForUser(userId: string, workspaceId?: string | null): Workspace | null {
  const all = listWorkspaces(userId);
  if (!all.length) return null;
  if (workspaceId) return all.find((w) => w.id === workspaceId) || all[0];
  return all[0];
}

export function getWorkspaceByApiKey(apiKey: string): Workspace | null {
  return (getDb().prepare("SELECT * FROM workspaces WHERE api_key = ?").get(apiKey) as Workspace | undefined) || null;
}

export function getWorkspaceById(id: string): Workspace | null {
  return (getDb().prepare("SELECT * FROM workspaces WHERE id = ?").get(id) as Workspace | undefined) || null;
}

export function trialState(ws: Workspace) {
  if (ws.plan === "premium") return { active: true, trial: false, expired: false, daysLeft: null as number | null };
  if (!ws.trial_started_at || !ws.trial_ends_at) {
    return { active: true, trial: false, expired: false, daysLeft: null as number | null, started: false };
  }
  const ends = new Date(ws.trial_ends_at).getTime();
  const daysLeft = Math.max(0, Math.ceil((ends - Date.now()) / 86400000));
  const expired = Date.now() > ends;
  return { active: !expired, trial: true, expired, daysLeft, started: true };
}

export function startTrialIfNeeded(ws: Workspace) {
  if (ws.plan === "premium" || ws.trial_started_at) return ws;
  const start = nowUtc();
  const end = new Date(Date.now() + brand.trialDays * 86400000).toISOString();
  getDb().prepare("UPDATE workspaces SET trial_started_at = ?, trial_ends_at = ? WHERE id = ?").run(start, end, ws.id);
  return getWorkspaceById(ws.id)!;
}

export function dynamicLinksActive(ws: Workspace) {
  if (ws.plan === "premium") return true;
  const state = trialState(ws);
  if (!ws.trial_started_at) return true;
  return state.active;
}

export function countAssets(workspaceId: string) {
  const db = getDb();
  const qr = (db.prepare("SELECT COUNT(*) as n FROM qr_codes WHERE workspace_id = ? AND archived = 0").get(workspaceId) as { n: number }).n;
  const links = (db.prepare("SELECT COUNT(*) as n FROM smart_links WHERE workspace_id = ?").get(workspaceId) as { n: number }).n;
  const barcodes = (db.prepare("SELECT COUNT(*) as n FROM barcodes WHERE workspace_id = ?").get(workspaceId) as { n: number }).n;
  return { qr, links, barcodes };
}

export function assertQuota(ws: Workspace, kind: "qr" | "links" | "barcodes") {
  if (ws.plan === "premium") return;
  const counts = countAssets(ws.id);
  const limit = kind === "qr" ? brand.freeLimits.qrCodes : kind === "links" ? brand.freeLimits.smartLinks : brand.freeLimits.barcodes;
  const used = counts[kind];
  if (used >= limit) {
    throw new Error(`Free plan limit reached (${limit} ${kind}). Upgrade to Premium for unlimited creations.`);
  }
}

export function createTeamWorkspace(userId: string, name: string) {
  const db = getDb();
  const ownedFree = (
    db.prepare("SELECT COUNT(*) as n FROM workspaces WHERE owner_id = ? AND kind = 'team' AND plan != 'premium'").get(userId) as { n: number }
  ).n;
  if (ownedFree >= brand.freeLimits.workspaces) {
    throw new Error(`Free accounts can own up to ${brand.freeLimits.workspaces} workspaces.`);
  }
  const id = newId("ws_");
  db.prepare(
    `INSERT INTO workspaces (id, owner_id, name, kind, plan, api_credits, api_key, created_at)
     VALUES (?, ?, ?, 'team', 'free', ?, ?, ?)`,
  ).run(id, userId, name, brand.starterApiCredits, newApiKey(), nowUtc());
  db.prepare("INSERT INTO workspace_members (workspace_id, user_id, role) VALUES (?, ?, 'owner')").run(id, userId);
  return id;
}
