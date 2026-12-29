// Repair a verified reciter using complete chapter responses from Quran Foundation.
// Usage: node --env-file=.env.local scripts/repair-reciter-timings.mjs 158
import { neon } from "@neondatabase/serverless"
import { prepareSourceVerses } from "./source-timing-validation.mjs"

const reciterId = Number(process.argv[2])
if (![158, 174].includes(reciterId))
  throw new Error("Choose a verified reciter: 158 or 174")
const onlyChapter = process.argv[3] ? Number(process.argv[3]) : null
if (
  onlyChapter !== null &&
  (!Number.isInteger(onlyChapter) || onlyChapter < 1 || onlyChapter > 114)
)
  throw new Error("Invalid chapter")
const { DATABASE_URL, QF_CLIENT_ID, QF_CLIENT_SECRET } = process.env
if (!DATABASE_URL || !QF_CLIENT_ID || !QF_CLIENT_SECRET)
  throw new Error("Missing database or Quran Foundation credentials")
const base =
  process.env.QF_API_BASE_URL || "https://apis.quran.foundation/content/api/v4"
const oauth = process.env.QF_OAUTH_BASE_URL || "https://oauth2.quran.foundation"
const tokenResponse = await fetch(`${oauth}/oauth2/token`, {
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
  signal: AbortSignal.timeout(30000),
})
if (!tokenResponse.ok)
  throw new Error(`Token request failed: ${tokenResponse.status}`)
const { access_token: token } = await tokenResponse.json()
if (!token) throw new Error("Missing access token")
const sql = neon(DATABASE_URL)
const counts = await sql`SELECT id, verses_count FROM wird.chapters ORDER BY id`
if (counts.length !== 114) throw new Error("Incomplete chapter catalog")
const chapters = []
const skipped = []
for (const row of counts.filter(
  (item) => onlyChapter === null || item.id === onlyChapter
)) {
  const chapter = Number(row.id)
  try {
    let response
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        response = await fetch(
          `${base}/chapter_recitations/${reciterId}/${chapter}?segments=true`,
          {
            headers: { "x-auth-token": token, "x-client-id": QF_CLIENT_ID },
            signal: AbortSignal.timeout(30000),
          }
        )
        if (response.ok || (response.status !== 429 && response.status < 500))
          break
      } catch (error) {
        if (attempt === 3) throw error
      }
      await new Promise((resolve) => setTimeout(resolve, 750 * 2 ** attempt))
    }
    if (!response?.ok)
      throw new Error(`Chapter ${chapter}: source returned ${response?.status}`)
    const { audio_file: audio } = await response.json()
    const entries = audio?.timestamps
    if (
      !audio?.audio_url?.startsWith("https://download.quranicaudio.com/") ||
      !Array.isArray(entries) ||
      entries.length !== Number(row.verses_count)
    )
      throw new Error(`Chapter ${chapter}: incomplete source data`)
    const verses = prepareSourceVerses(chapter, entries)
    const existing =
      await sql`SELECT count(*)::int AS count FROM wird.reciter_chapter_segments WHERE chapter_reciter_id = ${reciterId} AND chapter_id = ${chapter}`
    if (existing[0].count !== verses.length)
      throw new Error(`Chapter ${chapter}: stored verse count differs`)
    chapters.push({ chapter, audio, verses })
    if (chapter % 20 === 0) console.log(`Validated ${chapter}/114 chapters`)
  } catch (error) {
    skipped.push(chapter)
    console.error(`Skipped chapter ${chapter}: ${error.message}`)
  }
}
// Each chapter is updated only after its entire source response passes validation.
if (!chapters.length) throw new Error("No source chapters passed validation")
const lock =
  await sql`UPDATE wird.quran_sync_state SET is_running=true, status='running', last_attempt_at=now(), updated_at=now() WHERE id=1 AND is_running=false RETURNING id`
if (!lock.length) throw new Error("Quran sync is already running")
const failed = []
try {
  for (const { chapter, audio, verses } of chapters) {
    try {
      await sql.transaction([
        sql`UPDATE wird.reciter_chapter_audio SET audio_url=${audio.audio_url}, file_size=${audio.file_size ?? null}, duration_ms=${audio.duration ?? null}, source_record_id=${audio.id ?? null}, updated_at=now() WHERE chapter_reciter_id=${reciterId} AND chapter_id=${chapter}`,
        sql`UPDATE wird.reciter_chapter_segments AS s SET verse_key=v.verse_key, timestamp_from_ms=v.from_ms, timestamp_to_ms=v.to_ms, duration_ms=v.duration_ms, segments=v.segments, source_record_id=${audio.id ?? null}, updated_at=now() FROM jsonb_to_recordset(${JSON.stringify(verses)}::jsonb) AS v(verse_number int, verse_key text, from_ms int, to_ms int, duration_ms int, segments jsonb) WHERE s.chapter_reciter_id=${reciterId} AND s.chapter_id=${chapter} AND s.verse_number=v.verse_number`,
      ])
    } catch (error) {
      failed.push(chapter)
      console.error(`Failed chapter ${chapter}: ${error.message}`)
    }
    if (chapter % 20 === 0) console.log(`Updated ${chapter}/114 chapters`)
  }
} finally {
  await sql`UPDATE wird.quran_sync_state SET is_running=false, status=${failed.length || skipped.length ? "error" : "ok"}, last_error=${failed.length || skipped.length ? `Reciter ${reciterId} timing repair incomplete; skipped: ${skipped.join(",") || "none"}; failed: ${failed.join(",") || "none"}` : null}, last_error_at=${failed.length || skipped.length ? new Date().toISOString() : null}, updated_at=now() WHERE id=1`
}
if (failed.length || skipped.length) {
  console.error(
    `Updated ${chapters.length - failed.length} chapters; skipped ${skipped.length}; failed ${failed.length}`
  )
  console.error(
    `Skipped chapters: ${skipped.join(",") || "none"}; failed chapters: ${failed.join(",") || "none"}`
  )
  process.exitCode = 1
} else console.log(`Updated all ${chapters.length} requested chapters`)
