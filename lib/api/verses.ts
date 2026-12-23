import { getChapterById, getVersesByRange } from "@/lib/quran/queries"

export type VerseRangePayload = {
  chapter: {
    id: number
    chapterNumber: number
    nameArabic: string
    nameSimple: string
    versesCount: number
  }
  from: number
  to: number
  verses: Array<{
    id: number
    verseNumber: number
    verseKey: string
    textUthmani: string
    textQpcHafs: string | null
    juzNumber: number | null
    hizbNumber: number | null
    rubElHizbNumber: number | null
    pageNumber: number | null
  }>
}
export async function loadVerseRange(
  chapterId: number,
  from: number,
  to: number
): Promise<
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
