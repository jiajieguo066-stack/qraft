export type SqlDialect = "sqlite" | "postgres";

function ts(dialect: SqlDialect) {
  return dialect === "postgres" ? "TIMESTAMPTZ" : "TEXT";
}

function int(dialect: SqlDialect) {
  return dialect === "postgres" ? "INTEGER" : "INTEGER";
}

/** Idempotent schema for both SQLite and Postgres. Timestamps are UTC ISO / TIMESTAMPTZ. */
export function schemaStatements(dialect: SqlDialect, starterApiCredits: number): string[] {
  const t = ts(dialect);
  const i = int(dialect);
  return [
    `CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      created_at ${t} NOT NULL,
      affiliate_id TEXT,
      referred_at ${t},
      trial_started_at ${t},
      trial_reminder_stage ${i} NOT NULL DEFAULT 0,
      stripe_customer_id TEXT,
      stripe_subscription_id TEXT,
      plan TEXT NOT NULL DEFAULT 'free',
      plan_interval TEXT,
      plan_status TEXT NOT NULL DEFAULT 'inactive',
      flagged ${i} NOT NULL DEFAULT 0
    )`,
    `CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at ${t} NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS workspaces (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL,
      name TEXT NOT NULL,
      kind TEXT NOT NULL DEFAULT 'personal',
      plan TEXT NOT NULL DEFAULT 'free',
      billing_interval TEXT,
      plan_status TEXT NOT NULL DEFAULT 'inactive',
      trial_started_at ${t},
      trial_ends_at ${t},
      trial_reminder_stage ${i} NOT NULL DEFAULT 0,
      api_credits ${i} NOT NULL DEFAULT ${starterApiCredits},
      api_key TEXT UNIQUE NOT NULL,
      custom_domain TEXT,
      custom_domain_verified ${i} NOT NULL DEFAULT 0,
      timezone TEXT NOT NULL DEFAULT 'UTC',
      currency TEXT NOT NULL DEFAULT 'USD',
      tax_id TEXT,
      locale TEXT NOT NULL DEFAULT 'en',
      stripe_customer_id TEXT,
      stripe_subscription_id TEXT,
      created_at ${t} NOT NULL,
      FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS workspace_members (
      workspace_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'owner',
      PRIMARY KEY (workspace_id, user_id)
    )`,
    `CREATE TABLE IF NOT EXISTS qr_codes (
      id TEXT PRIMARY KEY,
      workspace_id TEXT NOT NULL,
      name TEXT NOT NULL,
      mode TEXT NOT NULL,
      qr_type TEXT NOT NULL,
      kind TEXT NOT NULL,
      payload TEXT NOT NULL,
      destination_url TEXT,
      slug TEXT UNIQUE,
      style_json TEXT NOT NULL,
      hosted_json TEXT,
      archived ${i} NOT NULL DEFAULT 0,
      created_at ${t} NOT NULL,
      updated_at ${t} NOT NULL,
      FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS smart_links (
      id TEXT PRIMARY KEY,
      workspace_id TEXT NOT NULL,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      destination_url TEXT NOT NULL,
      created_at ${t} NOT NULL,
      FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS barcodes (
      id TEXT PRIMARY KEY,
      workspace_id TEXT NOT NULL,
      name TEXT NOT NULL,
      format TEXT NOT NULL,
      value TEXT NOT NULL,
      created_at ${t} NOT NULL,
      FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS scan_events (
      id TEXT PRIMARY KEY,
      workspace_id TEXT NOT NULL,
      asset_type TEXT NOT NULL,
      asset_id TEXT NOT NULL,
      slug TEXT NOT NULL,
      occurred_at ${t} NOT NULL,
      device_type TEXT,
      os TEXT,
      browser TEXT,
      referrer TEXT,
      utm_source TEXT,
      utm_medium TEXT,
      utm_campaign TEXT,
      utm_term TEXT,
      utm_content TEXT,
      ip_hash TEXT,
      FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS webhooks (
      id TEXT PRIMARY KEY,
      workspace_id TEXT NOT NULL,
      url TEXT NOT NULL,
      secret TEXT NOT NULL,
      events TEXT NOT NULL,
      created_at ${t} NOT NULL,
      FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS webhook_deliveries (
      id TEXT PRIMARY KEY,
      webhook_id TEXT NOT NULL,
      event TEXT NOT NULL,
      status TEXT NOT NULL,
      response_code ${i},
      payload TEXT NOT NULL,
      created_at ${t} NOT NULL,
      FOREIGN KEY (webhook_id) REFERENCES webhooks(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS feedback (
      id TEXT PRIMARY KEY,
      qr_id TEXT NOT NULL,
      rating ${i},
      message TEXT,
      created_at ${t} NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS api_usage (
      id TEXT PRIMARY KEY,
      workspace_id TEXT NOT NULL,
      mode TEXT NOT NULL,
      credits ${i} NOT NULL,
      created_at ${t} NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS stripe_webhook_events (
      event_id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      processed_at ${t} NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS audit_events (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      workspace_id TEXT,
      kind TEXT NOT NULL,
      detail TEXT,
      created_at ${t} NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS affiliate_clicks (
      id TEXT PRIMARY KEY,
      affiliate_id TEXT NOT NULL,
      landing TEXT,
      created_at ${t} NOT NULL
    )`,
    `CREATE INDEX IF NOT EXISTS idx_scan_ws_time ON scan_events(workspace_id, occurred_at)`,
    `CREATE INDEX IF NOT EXISTS idx_qr_ws ON qr_codes(workspace_id)`,
    `CREATE INDEX IF NOT EXISTS idx_qr_slug ON qr_codes(slug)`,
    `CREATE INDEX IF NOT EXISTS idx_users_stripe_customer ON users(stripe_customer_id)`,
    `CREATE INDEX IF NOT EXISTS idx_users_trial ON users(trial_started_at, trial_reminder_stage)`,
  ];
}

export const USER_COLUMNS = [
  "affiliate_id",
  "referred_at",
  "trial_started_at",
  "trial_reminder_stage",
  "stripe_customer_id",
  "stripe_subscription_id",
  "plan",
  "plan_interval",
  "plan_status",
  "flagged",
] as const;

export const WORKSPACE_COLUMNS = [
  "plan_status",
  "trial_reminder_stage",
  "stripe_customer_id",
  "stripe_subscription_id",
] as const;

export function addColumnSql(dialect: SqlDialect, table: string, column: string, definition: string) {
  if (dialect === "postgres") {
    return `ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS ${column} ${definition}`;
  }
  return `ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`;
}

export function userColumnDefinitions(dialect: SqlDialect): Record<(typeof USER_COLUMNS)[number], string> {
  const t = ts(dialect);
  return {
    affiliate_id: "TEXT",
    referred_at: t,
    trial_started_at: t,
    trial_reminder_stage: "INTEGER NOT NULL DEFAULT 0",
    stripe_customer_id: "TEXT",
    stripe_subscription_id: "TEXT",
    plan: "TEXT NOT NULL DEFAULT 'free'",
    plan_interval: "TEXT",
    plan_status: "TEXT NOT NULL DEFAULT 'inactive'",
    flagged: "INTEGER NOT NULL DEFAULT 0",
  };
}

export function workspaceColumnDefinitions(dialect: SqlDialect): Record<(typeof WORKSPACE_COLUMNS)[number], string> {
  return {
    plan_status: "TEXT NOT NULL DEFAULT 'inactive'",
    trial_reminder_stage: "INTEGER NOT NULL DEFAULT 0",
    stripe_customer_id: "TEXT",
    stripe_subscription_id: "TEXT",
  };
}
