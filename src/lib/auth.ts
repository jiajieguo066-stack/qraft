import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { execute, newId, nowUtc, queryOne } from "./db";

export const SESSION_COOKIE = "qraft_session";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  affiliate_id?: string | null;
  plan?: string | null;
};

export function hashPassword(password: string) {
  return bcrypt.hashSync(password, 10);
}

export function verifyPassword(password: string, hash: string) {
  return bcrypt.compareSync(password, hash);
}

export async function createSession(userId: string) {
  const token = crypto.randomUUID() + crypto.randomUUID();
  const expires = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString();
  await execute("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)", [token, userId, expires]);
  return { token, expires };
}

export async function destroySession(token: string) {
  await execute("DELETE FROM sessions WHERE token = ?", [token]);
}

export async function userFromToken(token: string | undefined | null): Promise<SessionUser | null> {
  if (!token) return null;
  const row = await queryOne<{ id: string; email: string; name: string; expires_at: string; affiliate_id: string | null; plan: string | null }>(
    `SELECT u.id, u.email, u.name, u.affiliate_id, u.plan, s.expires_at
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token = ?`,
    [token],
  );
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    await destroySession(token);
    return null;
  }
  return { id: row.id, email: row.email, name: row.name, affiliate_id: row.affiliate_id, plan: row.plan };
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  return userFromToken(jar.get(SESSION_COOKIE)?.value);
}

export async function registerUser(email: string, password: string, name: string, affiliateId?: string | null) {
  const existing = await queryOne("SELECT id FROM users WHERE email = ?", [email.toLowerCase()]);
  if (existing) throw new Error("An account with that email already exists");
  const id = newId("usr_");
  const referred = affiliateId && affiliateId !== "widget" ? affiliateId : null;
  await execute(
    `INSERT INTO users (id, email, password_hash, name, created_at, affiliate_id, referred_at, plan, plan_status, trial_reminder_stage)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'free', 'inactive', 0)`,
    [id, email.toLowerCase(), hashPassword(password), name, nowUtc(), referred, referred ? nowUtc() : null],
  );
  return id;
}

export async function loginUser(email: string, password: string) {
  const row = await queryOne<{ id: string; password_hash: string }>("SELECT id, password_hash FROM users WHERE email = ?", [
    email.toLowerCase(),
  ]);
  if (!row || !verifyPassword(password, row.password_hash)) throw new Error("Invalid email or password");
  return row.id;
}

export async function getUserById(id: string) {
  return queryOne<{
    id: string;
    email: string;
    name: string;
    affiliate_id: string | null;
    trial_started_at: string | null;
    trial_reminder_stage: number;
    stripe_customer_id: string | null;
    stripe_subscription_id: string | null;
    plan: string;
    plan_interval: string | null;
    plan_status: string;
    flagged: number;
  }>("SELECT * FROM users WHERE id = ?", [id]);
}

export async function getUserByStripeCustomer(customerId: string) {
  return queryOne<{
    id: string;
    email: string;
    affiliate_id: string | null;
    plan: string;
    plan_interval: string | null;
    plan_status: string;
    stripe_customer_id: string | null;
    stripe_subscription_id: string | null;
  }>("SELECT * FROM users WHERE stripe_customer_id = ?", [customerId]);
}
