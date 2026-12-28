import { NextRequest, NextResponse } from "next/server"
import { qfFetch } from "@/lib/quran-foundation/client"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type TafsirPage = {
  verses?: Array<{
    verse_key?: string
    tafsirs?: Array<{ resource_id?: number; text?: string }>
  }>
  pagination?: { next_page?: number | null }
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams
  const raw = [params.get("chapter"), params.get("from"), params.get("to")]
  if (raw.some((value) => !value || !/^\d+$/.test(value)))
    return NextResponse.json({ error: "نطاق الآيات غير صالح" }, { status: 400 })
  const [chapter, from, to] = raw.map(Number)
  if (chapter < 1 || chapter > 114 || from < 1 || to < from || to > 286)
    return NextResponse.json({ error: "نطاق الآيات غير صالح" }, { status: 400 })

  try {
    const verses: Array<{ verseNumber: number; html: string }> = []
    const pages = Math.ceil((to - from + 1) / 50)
    for (let page = 1; page <= pages; page++) {
      const query = new URLSearchParams({
        from: `${chapter}:${from}`,
        to: `${chapter}:${to}`,
        tafsirs: "16",
        per_page: "50",
        page: String(page),
      })
      const { data } = await qfFetch<TafsirPage>(`/verses/by_range?${query}`, {
        scopes: ["content.quran.read", "content.tafsirs.read"],
        retries: 1,
        timeoutMs: 12000,
      })
      for (const verse of data.verses ?? []) {
        const match = /^(\d+):(\d+)$/.exec(verse.verse_key ?? "")
        const html = verse.tafsirs?.find(
          (item) => item.resource_id === 16
        )?.text
        if (!match || Number(match[1]) !== chapter || !html)
          throw new Error("incomplete tafsir")
        verses.push({ verseNumber: Number(match[2]), html })
      }
    }
    if (
      verses.length !== to - from + 1 ||
      verses.some((verse, index) => verse.verseNumber !== from + index)
    )
      throw new Error("incomplete tafsir")
    return NextResponse.json(
      {
        data: {
          chapterId: chapter,
          from,
          to,
          resourceId: 16,
          name: "التفسير الميسر",
          verses,
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    )
  } catch (error) {
    console.error(
      "Tafsir request failed",
      error instanceof Error ? error.message : "unknown error"
    )
    return NextResponse.json(
      { error: "تعذر تحميل التفسير الآن، حاول مرة أخرى." },
      { status: 503 }
    )
  }
}
