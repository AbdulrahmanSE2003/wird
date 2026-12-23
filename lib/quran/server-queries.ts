import type { Chapter, ChapterWithAudio } from "@/lib/api/types/chapter"
import type { Reciter } from "@/lib/api/types/reciter"
import type { RecitationMetadata } from "@/lib/api/types/recitation"
import type { VerseRange } from "@/lib/api/types/verse"
import type { VerseRangePayload } from "@/lib/api/verses"
import {
  getChapterById,
  getChaptersForReciter,
  getRecitationMetadata,
  getSegmentsByRange,
  getSupportedReciters,
  getVersesByRange,
} from "@/lib/quran/queries"
import { mapReciter } from "@/lib/api/types/reciter"
import { readWithRetry } from "@/lib/db/read-with-retry"
import { unstable_cache } from "next/cache"

const cachedReciters = unstable_cache(
  () => readWithRetry(() => getSupportedReciters()),
  ["supported-reciters-v1"],
  { revalidate: 300 }
)

const cachedChapters = unstable_cache(
  (id: number) => readWithRetry(() => getChaptersForReciter(id)),
  ["reciter-chapters-v1"],
  { revalidate: 300 }
)

export const getVerseTimings = unstable_cache(
  async (reciterId: number, chapterId: number, verseCount: number) => {
    const rows = await readWithRetry(() => getSegmentsByRange(reciterId, chapterId, 1, verseCount))
    return rows.map((row) => ({
      verseNumber: row.verse_number,
      fromMs: row.timestamp_from_ms,
      toMs: row.timestamp_to_ms,
    }))
  },
  ["verse-timings-v1"],
  { revalidate: 300 }
)

/**
 * Server-only: fetch supported reciters directly from DB (no HTTP).
 * Maps snake_case DB rows → camelCase frontend types.
 */
export async function getReciters(): Promise<Reciter[]> {
  const raw = await cachedReciters()
  return raw.map(mapReciter)
}

/**
 * Server-only: fetch chapters for a specific reciter directly from DB (no HTTP).
 * Returns empty array if no reciterId provided.
 */
export async function getChapters({
  reciterId,
}: { reciterId?: string | number }): Promise<Chapter[] | ChapterWithAudio[]> {
  if (!reciterId) return []
  const id = typeof reciterId === "string" ? Number(reciterId) : reciterId
  if (!Number.isInteger(id)) return []
  return (await cachedChapters(id)) as Chapter[] | ChapterWithAudio[]
}

/**
 * Server-only: fetch recitation metadata + optional verse range segments directly from DB.
 * Returns null if recitation not available for this reciter/chapter.
 */
export async function getRecitations({
  reciterId,
  chapterId,
  from,
  to,
}: {
  reciterId: number
  chapterId: number
  from?: number
  to?: number
}): Promise<(RecitationMetadata & { range: VerseRange | null }) | null> {
  const meta = await getRecitationMetadata(reciterId, chapterId)
  if (!meta) return null

  const metadata: RecitationMetadata = {
    reciterId: meta.chapter_reciter_id,
    chapterId: meta.chapter_id,
    chapterNumber: meta.chapter_number,
    chapterNameArabic: meta.name_arabic,
    chapterNameSimple: meta.name_simple,
    versesCount: meta.verses_count,
    audioUrl: meta.audio_url,
    audioFormat: meta.audio_format,
    fileSize: meta.file_size,
    durationMs: meta.duration_ms,
    hasTimestamps: meta.has_timestamps,
    hasWordSegments: meta.has_word_segments,
    segmentCount: meta.segment_count,
  }

  let range: VerseRange | null = null
  if (from !== undefined && to !== undefined) {
    const segments = await getSegmentsByRange(reciterId, chapterId, from, to)
    const expected = to - from + 1
    const isComplete = segments.length === expected
    const first = segments[0]
    const last = segments[segments.length - 1]

    range = {
      from,
      to,
      segmentCount: segments.length,
      isComplete,
      startMs: first?.timestamp_from_ms ?? null,
      endMs: last?.timestamp_to_ms ?? null,
      hasWordSegments: segments.some(
        (s) => Array.isArray(s.segments) && s.segments.length > 0
      ),
      segments: segments.map((s) => ({
        verseNumber: s.verse_number,
        verseKey: s.verse_key,
        fromMs: s.timestamp_from_ms,
        toMs: s.timestamp_to_ms,
        durationMs: s.duration_ms,
        words: Array.isArray(s.segments) ? (s.segments as Array<[number, number, number]>) : null,
      })),
    }
  }

  return { ...metadata, range }
}

/**
 * Server-only: fetch verse range (text + metadata) directly from DB (no HTTP).
 * Returns { ok: true, data } or { ok: false, status, error }.
 */
export async function getQuranVerses({
  chapterId,
  from,
  to,
}: {
  chapterId: number
  from: number
  to: number
}): Promise<
  | { ok: true; data: VerseRangePayload }
  | { ok: false; status: number; error: string }
> {
  const chapter = await getChapterById(chapterId)
  if (!chapter) {
    return { ok: false, status: 404, error: "Chapter not found" }
  }
  if (to > chapter.verses_count) {
    return {
      ok: false,
      status: 400,
      error: `Verse range exceeds chapter verse count (${chapter.verses_count})`,
    }
  }

  const verses = await getVersesByRange(chapterId, from, to)
  const expected = to - from + 1
  if (verses.length !== expected) {
    return {
      ok: false,
      status: 409,
      error: "Verse range is incomplete in local dataset",
    }
  }

  return {
    ok: true,
    data: {
      chapter: {
        id: chapter.id,
        chapterNumber: chapter.chapter_number,
        nameArabic: chapter.name_arabic,
        nameSimple: chapter.name_simple,
        versesCount: chapter.verses_count,
      },
      from,
      to,
      verses: verses.map((v) => ({
        id: v.id,
        verseNumber: v.verse_number,
        verseKey: v.verse_key,
        textUthmani: v.text_uthmani,
        textQpcHafs: v.text_qpc_hafs,
        juzNumber: v.juz_number,
        hizbNumber: v.hizb_number,
        rubElHizbNumber: v.rub_el_hizb_number,
        pageNumber: v.page_number,
      })),
    },
  }
}
