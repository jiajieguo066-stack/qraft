import { Pool, types } from "pg";
import type { DbClient, SqlParam } from "./types";
import { normalizeDbRow, toPostgresPlaceholders } from "./sql";

// Return INT8/COUNT values as numbers so call sites match SQLite.
types.setTypeParser(20, (value) => Number(value));

function needsSsl(connectionString: string) {
  return /neon\.tech|sslmode=require|amazonaws\.com/i.test(connectionString);
}

export function openPostgres(connectionString: string): { pool: Pool; client: DbClient } {
  const pool = new Pool({
    connectionString,
    max: Number(process.env.PG_POOL_MAX || 5),
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
    ssl: needsSsl(connectionString) ? { rejectUnauthorized: false } : undefined,
  });

  const client: DbClient = {
    dialect: "postgres",
    async query<T>(sql: string, params: SqlParam[] = []) {
      const result = await pool.query(toPostgresPlaceholders(sql), params);
      return (result.rows as Record<string, unknown>[]).map((row) => normalizeDbRow<T>(row)!) as T[];
    },
    async queryOne<T>(sql: string, params: SqlParam[] = []) {
      const result = await pool.query(toPostgresPlaceholders(sql), params);
      return normalizeDbRow<T>(result.rows[0] as Record<string, unknown> | undefined);
    },
    async execute(sql: string, params: SqlParam[] = []) {
      const result = await pool.query(toPostgresPlaceholders(sql), params);
      return { changes: result.rowCount ?? 0 };
    },
    async exec(sql: string) {
      await pool.query(sql);
    },
    async close() {
      await pool.end();
    },
  };

  return { pool, client };
}
