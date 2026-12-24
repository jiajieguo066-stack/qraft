import { brand } from "@/config/brand";
import { execute, newApiKey, newId, nowUtc, queryAll, queryOne } from "./db";
import { isPaidPlan } from "./plans";
import { getUserById } from "./auth";
import { renderTrialReminderEmail, sendTransactionalEmail, trialDashboardUrl, trialUnsubscribeUrl, trialUpgradeUrl } from "./email";

export type Workspace = {
  id: string;
  owner_id: string;
  name: string;
  kind: string;
  plan: string;
  billing_interval: string | null;
  plan_status: string | null;
  trial_started_at: string | null;
  trial_ends_at: string | null;
  trial_reminder_stage: number | null;
  api_credits: number;
  api_key: string;
  custom_domain: string | null;
  custom_domain_verified: number;
  timezone: string;
  currency: string;
  tax_id: string | null;
  locale: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  created_at: string;
};

export async function createPersonalWorkspace(userId: string, name: string) {
  const id = newId("ws_");
  await execute(
    `INSERT INTO workspaces (id, owner_id, name, kind, plan, plan_status, api_credits, api_key, created_at)
     VALUES (?, ?, ?, 'personal', 'free', 'inactive', ?, ?, ?)`,
    [id, userId, name, brand.starterApiCredits, newApiKey(), nowUtc()],
  );
  await execute("INSERT INTO workspace_members (workspace_id, user_id, role) VALUES (?, ?, 'owner')", [id, userId]);
  return id;
}

export async function listWorkspaces(userId: string): Promise<Workspace[]> {
  return queryAll<Workspace>(
    `SELECT w.* FROM workspaces w
     JOIN workspace_members m ON m.workspace_id = w.id
     WHERE m.user_id = ?
     ORDER BY w.kind = 'personal' DESC, w.created_at ASC`,
    [userId],
  );
}

export async function getWorkspaceForUser(userId: string, workspaceId?: string | null): Promise<Workspace | null> {
  const all = await listWorkspaces(userId);
  if (!all.length) return null;
  if (workspaceId) return all.find((w) => w.id === workspaceId) || all[0];
  return all[0];
}

export async function getWorkspaceByApiKey(apiKey: string): Promise<Workspace | null> {
  return (await queryOne<Workspace>("SELECT * FROM workspaces WHERE api_key = ?", [apiKey])) || null;
}

export async function getWorkspaceById(id: string): Promise<Workspace | null> {
  return (await queryOne<Workspace>("SELECT * FROM workspaces WHERE id = ?", [id])) || null;
}

export function trialState(ws: Workspace) {
  if (isPaidPlan(ws.plan)) return { active: true, trial: false, expired: false, daysLeft: null as number | null };
  if (!ws.trial_started_at || !ws.trial_ends_at) {
    return { active: true, trial: false, expired: false, daysLeft: null as number | null, started: false };
  }
  const ends = new Date(ws.trial_ends_at).getTime();
  const daysLeft = Math.max(0, Math.ceil((ends - Date.now()) / 86400000));
  const expired = Date.now() > ends;
  return { active: !expired, trial: true, expired, daysLeft, started: true };
}

export async function startTrialIfNeeded(ws: Workspace) {
  if (isPaidPlan(ws.plan) || ws.trial_started_at) return ws;
  const start = nowUtc();
  const end = new Date(Date.now() + brand.trialDays * 86400000).toISOString();
  await execute("UPDATE workspaces SET trial_started_at = ?, trial_ends_at = ?, trial_reminder_stage = 0 WHERE id = ?", [
    start,
    end,
    ws.id,
  ]);
  await execute(
    "UPDATE users SET trial_started_at = COALESCE(trial_started_at, ?), trial_reminder_stage = COALESCE(trial_reminder_stage, 0) WHERE id = ?",
    [start, ws.owner_id],
  );
  const owner = await getUserById(ws.owner_id);
  if (owner) {
    const email = renderTrialReminderEmail({
      to: owner.email,
      name: owner.name,
      day: 0,
      daysLeft: brand.trialDays,
      unsubscribeUrl: trialUnsubscribeUrl(owner.id),
      upgradeUrl: trialUpgradeUrl(),
      dashboardUrl: trialDashboardUrl(),
      workspaceName: ws.name,
      trialEndDate: end.slice(0, 10),
    });
    void sendTransactionalEmail({
      to: owner.email,
      subject: email.subject,
      text: email.text,
      html: email.html,
      from: email.from,
    });
  }
  return (await getWorkspaceById(ws.id))!;
}

export function dynamicLinksActive(ws: Workspace) {
  if (isPaidPlan(ws.plan)) return true;
  const state = trialState(ws);
  if (!ws.trial_started_at) return true;
  return state.active;
}

export async function countAssets(workspaceId: string) {
  const qr = (await queryOne<{ n: number }>("SELECT COUNT(*) as n FROM qr_codes WHERE workspace_id = ? AND archived = 0", [workspaceId]))?.n || 0;
  const links = (await queryOne<{ n: number }>("SELECT COUNT(*) as n FROM smart_links WHERE workspace_id = ?", [workspaceId]))?.n || 0;
  const barcodes = (await queryOne<{ n: number }>("SELECT COUNT(*) as n FROM barcodes WHERE workspace_id = ?", [workspaceId]))?.n || 0;
  return { qr, links, barcodes };
}

export async function assertQuota(ws: Workspace, kind: "qr" | "links" | "barcodes") {
  if (isPaidPlan(ws.plan)) return;
  const counts = await countAssets(ws.id);
  const limit = kind === "qr" ? brand.freeLimits.qrCodes : kind === "links" ? brand.freeLimits.smartLinks : brand.freeLimits.barcodes;
  const used = counts[kind];
  if (used >= limit) {
    throw new Error(`Free plan limit reached (${limit} ${kind}). Upgrade to Pro or Business for unlimited creations.`);
  }
}

export async function createTeamWorkspace(userId: string, name: string) {
  const ownedFree = (
    await queryOne<{ n: number }>(
      "SELECT COUNT(*) as n FROM workspaces WHERE owner_id = ? AND kind = 'team' AND plan NOT IN ('pro', 'business', 'premium')",
      [userId],
    )
  )?.n || 0;
  if (ownedFree >= brand.freeLimits.workspaces) {
    throw new Error(`Free accounts can own up to ${brand.freeLimits.workspaces} workspaces.`);
  }
  const id = newId("ws_");
  await execute(
    `INSERT INTO workspaces (id, owner_id, name, kind, plan, plan_status, api_credits, api_key, created_at)
     VALUES (?, ?, ?, 'team', 'free', 'inactive', ?, ?, ?)`,
    [id, userId, name, brand.starterApiCredits, newApiKey(), nowUtc()],
  );
  await execute("INSERT INTO workspace_members (workspace_id, user_id, role) VALUES (?, ?, 'owner')", [id, userId]);
  return id;
}

export async function applyPlanToOwner(opts: {
  userId: string;
  workspaceId?: string | null;
  plan: string;
  interval: string | null;
  status: string;
  customerId?: string | null;
  subscriptionId?: string | null;
}) {
  await execute(
    `UPDATE users SET plan = ?, plan_interval = ?, plan_status = ?,
      stripe_customer_id = COALESCE(?, stripe_customer_id),
      stripe_subscription_id = COALESCE(?, stripe_subscription_id)
     WHERE id = ?`,
    [opts.plan, opts.interval, opts.status, opts.customerId ?? null, opts.subscriptionId ?? null, opts.userId],
  );
  if (opts.workspaceId) {
    await execute(
      `UPDATE workspaces SET plan = ?, billing_interval = ?, plan_status = ?,
        stripe_customer_id = COALESCE(?, stripe_customer_id),
        stripe_subscription_id = COALESCE(?, stripe_subscription_id)
       WHERE id = ?`,
      [opts.plan, opts.interval, opts.status, opts.customerId ?? null, opts.subscriptionId ?? null, opts.workspaceId],
    );
  } else {
    await execute(
      `UPDATE workspaces SET plan = ?, billing_interval = ?, plan_status = ?,
        stripe_customer_id = COALESCE(?, stripe_customer_id),
        stripe_subscription_id = COALESCE(?, stripe_subscription_id)
       WHERE owner_id = ?`,
      [opts.plan, opts.interval, opts.status, opts.customerId ?? null, opts.subscriptionId ?? null, opts.userId],
    );
  }
}
