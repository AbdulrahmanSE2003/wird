import "server-only"
import { redirect } from "next/navigation"
import { getChapters, getReciters, getVerseTimings } from "@/lib/quran/server-queries"
import { clipDuration, MAX_CLIP_DURATION_MS } from "@/lib/quran/clip-duration"
import { parseChapterId, parseReciterId, parseVerseNumber } from "@/lib/quran/validation"

type Query = { reciterId?: string; chapterId?: string; from?: string; to?: string }

export async function requireRecitation(searchParams: Promise<Query>) {
  const query = await searchParams
  const reciterId = parseReciterId(query.reciterId ?? null)
  const chapterId = parseChapterId(query.chapterId ?? null)
  const from = parseVerseNumber(query.from ?? null)
  const to = parseVerseNumber(query.to ?? null)
  let valid = false
  if (reciterId && chapterId && from && to && from <= to) {
    try {
      const [reciters, chapters] = await Promise.all([getReciters(), getChapters({ reciterId })])
      const chapter = chapters.find((item) => item.id === chapterId)
      if (reciters.some((item) => item.chapterReciterId === reciterId) && chapter && "audioUrl" in chapter && typeof chapter.audioUrl === "string" && chapter.audioUrl && to <= chapter.versesCount) {
        const timings = await getVerseTimings(reciterId, chapterId, chapter.versesCount)
        const duration = clipDuration(timings, from, to)
        valid = duration !== null && duration <= MAX_CLIP_DURATION_MS
      }
    } catch (error) {
      console.warn("Could not validate recitation for workspace", error instanceof Error ? error.message : "unknown error")
    }
  }
  if (!valid) {
    const params = new URLSearchParams()
    for (const [key, value] of Object.entries(query)) if (typeof value === "string") params.set(key, value)
    redirect(`/create/recitation${params.size ? `?${params}` : ""}`)
  }
}
