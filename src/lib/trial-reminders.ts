import { brand } from "@/config/brand";
import { execute, queryAll } from "./db";
import { renderTrialReminderEmail, sendTransactionalEmail, trialDashboardUrl, trialUnsubscribeUrl, trialUpgradeUrl } from "./email";
import { queryOne } from "./db";
import { trackServer } from "./analytics-server";
import { isPaidPlan } from "./plans";

export const TRIAL_REMINDER_DAYS = [3, 5, 6, 7] as const;
export type TrialReminderDay = (typeof TRIAL_REMINDER_DAYS)[number];

export function reminderStageForDay(day: TrialReminderDay): number {
  return TRIAL_REMINDER_DAYS.indexOf(day) + 1;
}

export function dueReminderDay(startedAt: string, now = Date.now()): TrialReminderDay | null {
  const elapsedDays = Math.floor((now - new Date(startedAt).getTime()) / 86400000);
  if (elapsedDays >= 7) return 7;
  if (elapsedDays >= 6) return 6;
  if (elapsedDays >= 5) return 5;
  if (elapsedDays >= 3) return 3;
  return null;
}

type TrialUser = {
  id: string;
  email: string;
  name: string;
  plan: string;
  trial_started_at: string;
  trial_reminder_stage: number;
};

export async function findDueTrialUsers(now = Date.now()) {
  const users = await queryAll<TrialUser>(
    `SELECT id, email, name, plan, trial_started_at, trial_reminder_stage
     FROM users
     WHERE trial_started_at IS NOT NULL
       AND COALESCE(trial_reminder_stage, 0) < 4`,
  );
  return users
    .filter((user) => !isPaidPlan(user.plan))
    .map((user) => {
      const day = dueReminderDay(user.trial_started_at, now);
      if (!day) return null;
      const stage = reminderStageForDay(day);
      if ((user.trial_reminder_stage || 0) >= stage) return null;
      return { user, day, stage };
    })
    .filter((row): row is { user: TrialUser; day: TrialReminderDay; stage: number } => Boolean(row));
}

export async function runTrialReminders(now = Date.now()) {
  const due = await findDueTrialUsers(now);
  const results = [];
  for (const item of due) {
    const daysLeft = Math.max(0, brand.trialDays - item.day);
    const workspace = await queryOne<{ name: string; trial_ends_at: string | null }>(
      "SELECT name, trial_ends_at FROM workspaces WHERE owner_id = ? ORDER BY kind = 'personal' DESC LIMIT 1",
      [item.user.id],
    );
    const scans = await queryOne<{ n: number }>(
      `SELECT COUNT(*) as n FROM scan_events s
       JOIN workspaces w ON w.id = s.workspace_id
       WHERE w.owner_id = ?`,
      [item.user.id],
    );
    const email = renderTrialReminderEmail({
      to: item.user.email,
      name: item.user.name,
      day: item.day,
      daysLeft: item.day === 7 ? 0 : daysLeft,
      unsubscribeUrl: trialUnsubscribeUrl(item.user.id),
      upgradeUrl: trialUpgradeUrl(),
      dashboardUrl: trialDashboardUrl(),
      workspaceName: workspace?.name || "Personal",
      scanCount: scans?.n || 0,
      trialEndDate: workspace?.trial_ends_at ? workspace.trial_ends_at.slice(0, 10) : undefined,
    });
    const delivery = await sendTransactionalEmail({
      to: item.user.email,
      subject: email.subject,
      text: email.text,
      html: email.html,
      from: email.from,
    });
    await execute(
      "UPDATE users SET trial_reminder_stage = ? WHERE id = ? AND COALESCE(trial_reminder_stage, 0) < ?",
      [item.stage, item.user.id, item.stage],
    );
    await execute(
      "UPDATE workspaces SET trial_reminder_stage = ? WHERE owner_id = ? AND COALESCE(trial_reminder_stage, 0) < ?",
      [item.stage, item.user.id, item.stage],
    );
    await trackServer("trial_reminder_sent", {
      day: item.day,
      channel: "email",
      user_id: item.user.id,
    });
    await trackServer("trial_expiring_notice_shown", {
      day: item.day,
      channel: "email",
      user_id: item.user.id,
    });
    results.push({
      userId: item.user.id,
      email: item.user.email,
      day: item.day,
      stage: item.stage,
      dryRun: delivery.dryRun,
      payload: { subject: email.subject, text: email.text },
    });
  }
  return { processed: results.length, results };
}

export function cronAuthorized(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const header = req.headers.get("authorization") || "";
  const bearer = header.replace(/^Bearer\s+/i, "");
  const alt = req.headers.get("x-cron-secret") || "";
  return bearer === secret || alt === secret;
}
