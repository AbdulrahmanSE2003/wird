import { NextRequest, NextResponse } from "next/server"
import { dbConfigured } from "@/lib/db"
import { getChapterById, getVersesByRange } from "@/lib/quran/queries"
import { parseChapterId, parseVerseNumber } from "@/lib/quran/validation"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(req: NextRequest) {
  if (!dbConfigured()) {
    return NextResponse.json(
      { error: "DATABASE_URL is not configured" },
      { status: 503 }
    )
  }

  const sp = req.nextUrl.searchParams
  const chapterId = parseChapterId(sp.get("chapterId") ?? sp.get("surahId"))
  const from = parseVerseNumber(sp.get("from"))
  const to = parseVerseNumber(sp.get("to"))

  if (!chapterId || !from || !to) {
    return NextResponse.json(
      { error: "chapterId, from, and to are required" },
      { status: 400 }
    )
  }
  if (from > to) {
    return NextResponse.json(
      { error: "from must be <= to" },
      { status: 400 }
    )
  }

  try {
    const chapter = await getChapterById(chapterId)
    if (!chapter) {
      return NextResponse.json({ error: "Chapter not found" }, { status: 404 })
    }
    if (to > chapter.verses_count) {
      return NextResponse.json(
        {
          error: `Verse range exceeds chapter verse count (${chapter.verses_count})`,
        },
        { status: 400 }
      )
    }

    const verses = await getVersesByRange(chapterId, from, to)
    const expected = to - from + 1
    if (verses.length !== expected) {
      return NextResponse.json(
        {
          error: "Verse range is incomplete in local dataset",
          meta: { expected, actual: verses.length },
        },
        { status: 409 }
      )
    }

    return NextResponse.json(
      {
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
        meta: {
          source: "Quran Foundation quran_core (synced to private DB, unmodified)",
        },
      },
      {
        headers: {
          "Cache-Control": "private, max-age=300, stale-while-revalidate=3600",
        },
      }
    )
  } catch (e) {
    const err = e as { code?: string; cause?: unknown; message?: string }
    console.error("GET /api/quran/verses failed", {
      message: err?.message,
      code: err?.code,
      cause: err?.cause,
    })
    return NextResponse.json(
      { error: "Failed to load verses" },
      { status: 500 }
    )
  }
}