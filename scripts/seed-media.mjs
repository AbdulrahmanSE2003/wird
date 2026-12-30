import { neon } from "@neondatabase/serverless"

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required")

const { MEDIA_ASSETS, MEDIA_CATEGORIES } = await import(
  "../lib/creation/assets.ts"
)
const sql = neon(process.env.DATABASE_URL)

const categories = Object.entries(MEDIA_CATEGORIES)
for (const [index, [id, label]] of categories.entries()) {
  await sql`
    INSERT INTO wird.media_categories (id, label, sort_order)
    VALUES (${id}, ${label}, ${index + 1})
    ON CONFLICT (id) DO NOTHING
  `
}

let inserted = 0
for (const [index, item] of MEDIA_ASSETS.entries()) {
  const result = await sql`
    INSERT INTO wird.media_assets
      (id, label, category, type, source_kind, src, duration, is_active, sort_order, status)
    VALUES
      (${item.id}, ${item.label}, ${item.category}, ${item.type}, 'static', ${item.src},
       ${item.duration ?? null}, true, ${index + 1}, 'ready')
    ON CONFLICT (id) DO NOTHING
    RETURNING id
  `
  if (result.length) inserted++
}

console.log(
  `Seed complete: ${inserted} new media assets (${MEDIA_ASSETS.length} total in static catalog)`
)
