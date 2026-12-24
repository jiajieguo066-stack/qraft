import fs from "fs";
import { brand } from "@/config/brand";
import { seedIfEmpty } from "./seed";
import {
  addColumnSql,
  schemaStatements,
  USER_COLUMNS,
  userColumnDefinitions,
  WORKSPACE_COLUMNS,
  workspaceColumnDefinitions,
  type SqlDialect,
} from "./db/schema";
import { isPostgresUrl } from "./db/sql";
import { openPostgres } from "./db/postgres";
import { openSqlite, resolveSqlitePath } from "./db/sqlite";
import type { DbClient, SqlParam } from "./db/types";

export type { DbClient, SqlParam };

let client: DbClient | null = null;
let initPromise: Promise<DbClient> | null = null;

export function usingPostgres() {
  return isPostgresUrl(process.env.DATABASE_URL);
}

export function currentDialect(): SqlDialect {
  return usingPostgres() ? "postgres" : "sqlite";
}

async function migrate(db: DbClient) {
  for (const statement of schemaStatements(db.dialect, brand.starterApiCredits)) {
    await db.exec(statement);
  }
  await ensureColumns(db);
}

async function existingColumns(db: DbClient, table: string): Promise<Set<string>> {
  if (db.dialect === "sqlite") {
    const rows = await db.query<{ name: string }>(`PRAGMA table_info(${table})`);
    return new Set(rows.map((row) => row.name));
  }
  const rows = await db.query<{ column_name: string }>(
    `SELECT column_name FROM information_schema.columns WHERE table_name = ?`,
    [table],
  );
  return new Set(rows.map((row) => row.column_name));
}

async function ensureColumns(db: DbClient) {
  const userCols = await existingColumns(db, "users");
  const userDefs = userColumnDefinitions(db.dialect);
  for (const column of USER_COLUMNS) {
    if (!userCols.has(column)) {
      try {
        await db.exec(addColumnSql(db.dialect, "users", column, userDefs[column]));
      } catch {
        // Column already exists on concurrent init.
      }
    }
  }
  const workspaceCols = await existingColumns(db, "workspaces");
  const workspaceDefs = workspaceColumnDefinitions(db.dialect);
  for (const column of WORKSPACE_COLUMNS) {
    if (!workspaceCols.has(column)) {
      try {
        await db.exec(addColumnSql(db.dialect, "workspaces", column, workspaceDefs[column]));
      } catch {
        // Column already exists on concurrent init.
      }
    }
  }
}

async function init(): Promise<DbClient> {
  if (client) return client;
  if (usingPostgres()) {
    const opened = openPostgres(process.env.DATABASE_URL!.trim());
    client = opened.client;
  } else {
    const opened = openSqlite(resolveSqlitePath());
    client = opened.client;
  }
  await migrate(client);
  await seedIfEmpty(client);
  return client;
}

export async function getDb(): Promise<DbClient> {
  if (client) return client;
  if (!initPromise) {
    initPromise = init().catch((error) => {
      initPromise = null;
      client = null;
      throw error;
    });
  }
  return initPromise;
}

export async function queryAll<T = Record<string, unknown>>(sql: string, params: SqlParam[] = []): Promise<T[]> {
  const db = await getDb();
  return db.query<T>(sql, params);
}

export async function queryOne<T = Record<string, unknown>>(sql: string, params: SqlParam[] = []): Promise<T | undefined> {
  const db = await getDb();
  return db.queryOne<T>(sql, params);
}

export async function execute(sql: string, params: SqlParam[] = []): Promise<{ changes: number }> {
  const db = await getDb();
  return db.execute(sql, params);
}

export async function withTransaction<T>(fn: (db: DbClient) => Promise<T>): Promise<T> {
  const db = await getDb();
  await db.exec("BEGIN");
  try {
    const result = await fn(db);
    await db.exec("COMMIT");
    return result;
  } catch (error) {
    try {
      await db.exec("ROLLBACK");
    } catch {
      // Ignore rollback failures after a broken connection.
    }
    throw error;
  }
}

export async function resetDbForTests(filePath: string) {
  if (client) {
    await client.close();
    client = null;
    initPromise = null;
  }
  process.env.QRAFT_DB_PATH = filePath;
  delete process.env.DATABASE_URL;
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  return getDb();
}

export async function closeDb() {
  if (client) {
    await client.close();
    client = null;
    initPromise = null;
  }
}

export function nowUtc(): string {
  return new Date().toISOString();
}

export function newId(prefix = ""): string {
  return `${prefix}${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
}

export function newSlug(length = 7): string {
  const alphabet = "abcdefghijkmnopqrstuvwxyz23456789";
  let out = "";
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  for (const b of bytes) out += alphabet[b % alphabet.length];
  return out;
}

export function newApiKey(): string {
  return `qk_live_${crypto.randomUUID().replace(/-/g, "")}`;
}

export { schemaStatements } from "./db/schema";
export { toPostgresPlaceholders, isPostgresUrl } from "./db/sql";
export { resolveSqlitePath } from "./db/sqlite";
