import { neon } from "@neondatabase/serverless";
import fs from "node:fs";
import path from "node:path";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("DATABASE_URL is required");
  process.exit(1);
}

const sql = neon(databaseUrl);
const migrationsDir = path.resolve("db/migrations");
const files = fs.readdirSync(migrationsDir).filter((f) => f.endsWith(".sql")).sort();

for (const file of files) {
  const id = file.replace(/\.sql$/, "");
  const applied = await sql`SELECT 1 FROM wird.schema_migrations WHERE id = ${id} LIMIT 1`.catch(() => []);
  if (Array.isArray(applied) && applied.length > 0) {
    console.log(`skip ${id}`);
    continue;
  }
  const raw = fs.readFileSync(path.join(migrationsDir, file), "utf8");
  const statements = raw
    .split(/;\s*\n/)
    .map((s) => s.replace(/^(--[^\n]*\n)+/, "").trim())
    .filter(Boolean)
    .map((s) => (s.endsWith(";") ? s : s + ";"));
  // execute sequentially
  for (const stmt of statements) {
    await sql.query(stmt);
  }
  console.log(`applied ${id}`);
}
console.log("migrations complete");
