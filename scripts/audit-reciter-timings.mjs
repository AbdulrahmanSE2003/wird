// Read-only comparison of saved timings with Quran Foundation.
import { neon } from "@neondatabase/serverless"

const { DATABASE_URL, QF_CLIENT_ID, QF_CLIENT_SECRET } = process.env
if (!DATABASE_URL || !QF_CLIENT_ID || !QF_CLIENT_SECRET)
  throw new Error("Missing credentials")
const base =
  process.env.QF_API_BASE_URL || "https://apis.quran.foundation/content/api/v4"
const oauth = process.env.QF_OAUTH_BASE_URL || "https://oauth2.quran.foundation"
const response = await fetch(`${oauth}/oauth2/token`, {
  method: "POST",
  headers: {
    Authorization: `Basic ${Buffer.from(`${QF_CLIENT_ID}:${QF_CLIENT_SECRET}`).toString("base64")}`,
    "Content-Type": "application/x-www-form-urlencoded",
  },
  body: new URLSearchParams({
    grant_type: "client_credentials",
    scope:
      "content.audio.read content.metadata.read content.quran.read content.sync.read",
  }),
})
if (!response.ok) throw new Error(`Token request failed: ${response.status}`)
const { access_token: token } = await response.json()
const sql = neon(DATABASE_URL)
const allReaders =
  await sql`SELECT chapter_reciter_id, name_arabic FROM wird.reciters WHERE is_supported ORDER BY supported_rank`
const requestedId = process.argv[2] ? Number(process.argv[2]) : null
const readers = requestedId
  ? allReaders.filter((reader) => reader.chapter_reciter_id === requestedId)
  : allReaders
if (!readers.length) throw new Error("No matching supported reciter")
const chapterIds = process.argv.includes("--all-chapters")
  ? Array.from({ length: 114 }, (_, index) => index + 1)
  : [1, 22]
const failures = []
let changedChapters = 0
let changedVerses = 0
for (const reader of readers) {
  for (const chapter of chapterIds) {
    try {
      const result = await fetch(
        `${base}/chapter_recitations/${reader.chapter_reciter_id}/${chapter}?segments=true`,
        {
          headers: { "x-auth-token": token, "x-client-id": QF_CLIENT_ID },
          signal: AbortSignal.timeout(30000),
        }
      )
      if (!result.ok) throw new Error(`HTTP ${result.status}`)
      const { audio_file: audio } = await result.json()
      const rows =
        await sql`SELECT verse_number, timestamp_from_ms, timestamp_to_ms FROM wird.reciter_chapter_segments WHERE chapter_reciter_id=${reader.chapter_reciter_id} AND chapter_id=${chapter} ORDER BY verse_number`
      if (!audio?.timestamps || rows.length !== audio.timestamps.length)
        throw new Error("incomplete data")
      const changed = rows.filter(
        (row, index) =>
          row.timestamp_from_ms !== audio.timestamps[index].timestamp_from ||
          row.timestamp_to_ms !== audio.timestamps[index].timestamp_to
      ).length
      if (changed) changedChapters++
      changedVerses += changed
      if (changed || chapterIds.length < 3)
        console.log(
          `${reader.name_arabic} chapter=${chapter} differing=${changed}/${rows.length}`
        )
    } catch (error) {
      failures.push(`${reader.chapter_reciter_id}/${chapter}: ${error.message}`)
    }
  }
}
console.log(
  `Changed chapters: ${changedChapters}; changed verses: ${changedVerses}`
)
if (failures.length) {
  console.error(failures.join("\n"))
  process.exitCode = 1
}
