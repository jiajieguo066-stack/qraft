import fs from "fs";
import path from "path";
import Database from "better-sqlite3";
import type { DbClient, SqlParam } from "./types";
import { normalizeDbRow } from "./sql";

export function resolveSqlitePath(): string {
  if (process.env.QRAFT_DB_PATH) return process.env.QRAFT_DB_PATH;
  if (process.env.VERCEL) return "/tmp/qraft.sqlite";
  return path.join(process.cwd(), "data", "qraft.sqlite");
}

export function openSqlite(filePath = resolveSqlitePath()): { db: Database.Database; client: DbClient } {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const db = new Database(filePath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  const client: DbClient = {
    dialect: "sqlite",
    async query<T>(sql: string, params: SqlParam[] = []) {
      const rows = db.prepare(sql).all(...params) as Record<string, unknown>[];
      return rows.map((row) => normalizeDbRow<T>(row)!) as T[];
    },
    async queryOne<T>(sql: string, params: SqlParam[] = []) {
      const row = db.prepare(sql).get(...params) as Record<string, unknown> | undefined;
      return normalizeDbRow<T>(row);
    },
    async execute(sql: string, params: SqlParam[] = []) {
      const result = db.prepare(sql).run(...params);
      return { changes: result.changes };
    },
    async exec(sql: string) {
      db.exec(sql);
    },
    async close() {
      db.close();
    },
  };

  return { db, client };
}
