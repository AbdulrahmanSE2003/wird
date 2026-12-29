import { readFile } from "node:fs/promises"
import { neon } from "@neondatabase/serverless"

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required")
const topics = JSON.parse(await readFile("db/waiting-topics.json", "utf8"))
const sql = neon(process.env.DATABASE_URL)
for (const item of topics) {
  await sql`INSERT INTO wird.waiting_topics
    (id, category, title, body, explanation, attribution, grade, reference, source_name, source_url)
    VALUES (${item.id}, ${item.category}, ${item.title}, ${item.body}, ${item.explanation}, ${item.attribution}, ${item.grade}, ${item.reference}, ${item.sourceName}, ${item.sourceUrl})
    ON CONFLICT (id) DO UPDATE SET category = EXCLUDED.category, title = EXCLUDED.title,
    body = EXCLUDED.body, explanation = EXCLUDED.explanation, attribution = EXCLUDED.attribution,
    grade = EXCLUDED.grade, reference = EXCLUDED.reference, source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url, updated_at = now()`
}
console.log(`Imported ${topics.length} topics`)
