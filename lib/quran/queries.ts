import { getSql } from "@/lib/db"
import type {
  ChapterRow,
  ReciterChapterAudioRow,
  ReciterRow,
  SegmentRow,
  SyncState,
  VerseRow,
} from "./types"

export async function getChapters(): Promise<ChapterRow[]> {
  const sql = getSql()
  const rows = await sql`
    SELECT
  id,
  chapter_number AS "chapterNumber",
  name_arabic AS "nameArabic",
  name_simple AS "nameSimple",
  name_complex AS "nameComplex",
  translated_name_en AS "translatedNameEn",
  verses_count AS "versesCount",
  revelation_place AS "revelationPlace",
  revelation_order AS "revelationOrder",
  bismillah_pre AS "bismillahPre"
    FROM wird.chapters
    ORDER BY chapter_number ASC
  `
  return rows as ChapterRow[]
}

export async function getSupportedReciters(): Promise<ReciterRow[]> {
  const sql = getSql()
  const rows = await sql`
    SELECT chapter_reciter_id, reciter_person_id, name_arabic, name_english,
           qirat_name_arabic, qirat_name_english, style_name, approved, is_supported, supported_rank
    FROM wird.reciters
    WHERE is_supported = true
    ORDER BY supported_rank ASC NULLS LAST, name_english ASC NULLS LAST, chapter_reciter_id ASC
  `
  return rows as ReciterRow[]
}

export async function getChaptersForReciter(reciterId: number) {
  const sql = getSql()
  const rows = await sql`
    SELECT
      c.id,
      c.chapter_number AS "chapterNumber",
      c.name_arabic AS "nameArabic",
      c.name_simple AS "nameSimple",
      c.name_complex AS "nameComplex",
      c.translated_name_en AS "translatedNameEn",
      c.verses_count AS "versesCount",
      c.revelation_place AS "revelationPlace",
      c.revelation_order AS "revelationOrder",
      c.bismillah_pre AS "bismillahPre",
      ca.audio_url AS "audioUrl",
      ca.duration_ms AS "durationMs",
      ca.has_timestamps AS "hasTimestamps"
    FROM wird.chapters c
    INNER JOIN wird.reciter_chapter_audio ca
      ON ca.chapter_id = c.id
    WHERE ca.chapter_reciter_id = ${reciterId}
    ORDER BY c.chapter_number ASC
  `
  return rows
}

export async function getRecitationMetadata(
  chapterReciterId: number,
  chapterId: number
): Promise<
  | (ReciterChapterAudioRow & {
      chapter_number: number
      name_arabic: string
      name_simple: string
      verses_count: number
    })
  | null
> {
  const sql = getSql()
  const rows = await sql`
    SELECT a.chapter_reciter_id, a.chapter_id, a.audio_url, a.audio_format, a.file_size, a.duration_ms,
           a.has_timestamps, a.has_word_segments, a.segment_count,
           c.chapter_number, c.name_arabic, c.name_simple, c.verses_count
    FROM wird.reciter_chapter_audio a
    JOIN wird.chapters c ON c.id = a.chapter_id
    WHERE a.chapter_reciter_id = ${chapterReciterId} AND a.chapter_id = ${chapterId}
    LIMIT 1
  `
  return (
    (rows[0] as
      | (ReciterChapterAudioRow & {
          chapter_number: number
          name_arabic: string
          name_simple: string
          verses_count: number
        })
      | undefined) ?? null
  )
}

export async function getVersesByRange(
  chapterId: number,
  from: number,
  to: number
): Promise<VerseRow[]> {
  const sql = getSql()
  const rows = await sql`
    SELECT id, chapter_id, verse_number, verse_key, text_uthmani, text_qpc_hafs,
           juz_number, hizb_number, rub_el_hizb_number, page_number
    FROM wird.verses
    WHERE chapter_id = ${chapterId} AND verse_number >= ${from} AND verse_number <= ${to}
    ORDER BY verse_number ASC
  `
  return rows as VerseRow[]
}

export async function getSegmentsByRange(
  chapterReciterId: number,
  chapterId: number,
  from: number,
  to: number
): Promise<SegmentRow[]> {
  const sql = getSql()
  const rows = await sql`
    SELECT verse_number, verse_key, timestamp_from_ms, timestamp_to_ms, duration_ms, segments
    FROM wird.reciter_chapter_segments
    WHERE chapter_reciter_id = ${chapterReciterId} AND chapter_id = ${chapterId}
      AND verse_number >= ${from} AND verse_number <= ${to}
    ORDER BY verse_number ASC
  `
  return rows as SegmentRow[]
}

export async function getSyncState(): Promise<SyncState | null> {
  const sql = getSql()
  const rows = await sql`
    SELECT last_attempt_at, last_success_at, last_error, last_error_at, status, is_running,
           quran_core_next_sync_token, details
    FROM wird.quran_sync_state
    WHERE id = 1
    LIMIT 1
  `
  return (rows[0] as SyncState | undefined) ?? null
}

export async function getChapterById(
  chapterId: number
): Promise<ChapterRow | null> {
  const sql = getSql()
  const rows = await sql`
    SELECT id, chapter_number, name_arabic, name_simple, name_complex, translated_name_en,
           verses_count, revelation_place, revelation_order, bismillah_pre
    FROM wird.chapters WHERE id = ${chapterId} LIMIT 1
  `
  return (rows[0] as ChapterRow | undefined) ?? null
}
