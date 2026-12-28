import "server-only"
import {
  getChapters,
  getReciters,
  getVerseTimings,
} from "@/lib/quran/server-queries"
import { getVersesByRange } from "@/lib/quran/queries"
import { readWithRetry } from "@/lib/db/read-with-retry"
import { clipDuration, MAX_CLIP_DURATION_MS } from "@/lib/quran/clip-duration"
import type { RecitationData } from "./types"

export async function loadCreationRecitation(
  reciterId: number,
  chapterId: number,
  from: number,
  to: number
): Promise<RecitationData> {
  const [chapters, reciters] = await Promise.all([
    getChapters({ reciterId }),
    getReciters(),
  ])
  const reciter = reciters.find((item) => item.chapterReciterId === reciterId)
  const chapter = chapters.find((item) => item.id === chapterId)
  if (
    !chapter ||
    !("audioUrl" in chapter) ||
    typeof chapter.audioUrl !== "string" ||
    !chapter.audioUrl ||
    from < 1 ||
    to < from ||
    to > chapter.versesCount
  )
    throw new Error("التلاوة المحددة غير متاحة")
  const [timings, rows] = await Promise.all([
    getVerseTimings(reciterId, chapterId, chapter.versesCount),
    readWithRetry(() => getVersesByRange(chapterId, from, to)),
  ])
  const duration = clipDuration(timings, from, to)
  if (
    duration === null ||
    duration > MAX_CLIP_DURATION_MS ||
    rows.length !== to - from + 1
  )
    throw new Error(
      "بيانات الآيات أو توقيتاتها غير مكتملة أو مدة التلاوة أطول من دقيقتين ونصف"
    )
  const verses = rows.map((row, index) => {
    const timing = timings.find((item) => item.verseNumber === row.verse_number)
    if (!timing || row.verse_number !== from + index || !row.text_uthmani)
      throw new Error("نص الآيات أو توقيتاتها غير مكتمل")
    return {
      verseNumber: row.verse_number,
      text: row.text_uthmani,
      qpcText: row.text_qpc_hafs,
      fromMs: timing.fromMs,
      toMs: timing.toMs,
    }
  })
  return {
    reciterId,
    chapterId,
    chapterName: chapter.nameArabic,
    chapterInfo: {
      versesCount: chapter.versesCount,
      revelationPlace: chapter.revelationPlace,
      revelationOrder: chapter.revelationOrder,
    },
    reciterName: reciter?.nameArabic ?? reciter?.nameEnglish ?? "القارئ",
    from,
    to,
    audioUrl: chapter.audioUrl,
    startMs: verses[0].fromMs,
    endMs: verses[verses.length - 1].toMs,
    verses,
  }
}
