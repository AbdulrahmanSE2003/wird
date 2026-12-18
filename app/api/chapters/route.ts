import { NextRequest, NextResponse } from "next/server"

import { dbConfigured } from "@/lib/db"
import { getChapters, getChaptersForReciter } from "@/lib/quran/queries"
import { parseReciterId } from "@/lib/quran/validation"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(req: NextRequest) {
  if (!dbConfigured()) {
    return NextResponse.json(
      { error: "DATABASE_URL is not configured" },
      { status: 503 }
    )
  }
  const reciterIdRaw = req.nextUrl.searchParams.get("reciterId")
  const reciterId = reciterIdRaw ? parseReciterId(reciterIdRaw) : null
  if (reciterIdRaw && !reciterId) {
    return NextResponse.json({ error: "Invalid reciterId" }, { status: 400 })
  }

  console.log("HEREEE")

  try {
    const chapters = reciterId
      ? await getChaptersForReciter(reciterId)
      : await getChapters()
    return NextResponse.json(
      {
        data: chapters,
        meta: {
          count: chapters.length,
          reciterId: reciterId ?? null,
          filteredByReciter: Boolean(reciterId),
        },
      },
      {
        headers: {
          "Cache-Control": "private, max-age=300, stale-while-revalidate=3600",
        },
      }
    )
  } catch (e) {
    console.error("GET /api/chapters failed", e)
    return NextResponse.json(
      { error: "Failed to load chapters" },
      { status: 500 }
    )
  }
}
