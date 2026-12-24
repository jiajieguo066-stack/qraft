export type SqlParam = string | number | boolean | null | undefined;

export type QueryResultRow = Record<string, unknown>;

export interface DbClient {
  dialect: "sqlite" | "postgres";
  query<T = QueryResultRow>(sql: string, params?: SqlParam[]): Promise<T[]>;
  queryOne<T = QueryResultRow>(sql: string, params?: SqlParam[]): Promise<T | undefined>;
  execute(sql: string, params?: SqlParam[]): Promise<{ changes: number }>;
  exec(sql: string): Promise<void>;
  close(): Promise<void>;
}
