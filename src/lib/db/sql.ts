/** Convert SQLite-style `?` placeholders to Postgres `$1`, `$2`, ... while skipping quoted strings. */
export function toPostgresPlaceholders(sql: string): string {
  let index = 0;
  let out = "";
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < sql.length; i++) {
    const char = sql[i];
    const prev = i > 0 ? sql[i - 1] : "";
    if (char === "'" && !inDouble && prev !== "\\") {
      inSingle = !inSingle;
      out += char;
      continue;
    }
    if (char === '"' && !inSingle && prev !== "\\") {
      inDouble = !inDouble;
      out += char;
      continue;
    }
    if (char === "?" && !inSingle && !inDouble) {
      index += 1;
      out += `$${index}`;
      continue;
    }
    out += char;
  }
  return out;
}

export function normalizeDbValue(value: unknown): unknown {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "bigint") return Number(value);
  return value;
}

export function normalizeDbRow<T>(row: Record<string, unknown> | undefined): T | undefined {
  if (!row) return undefined;
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    out[key] = normalizeDbValue(value);
  }
  return out as T;
}

export function isPostgresUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  return /^postgres(ql)?:\/\//i.test(url.trim());
}
