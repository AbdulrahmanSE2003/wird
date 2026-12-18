import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let _sql: NeonQueryFunction<false, false> | undefined;

export function getSql(): NeonQueryFunction<false, false> {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not configured");
  }
  if (!_sql) {
    _sql = neon(url);
  }
  return _sql;
}

export function dbConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}
