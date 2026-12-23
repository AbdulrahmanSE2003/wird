import { NextRequest, NextResponse } from "next/server"
import { getRecitationMetadata } from "@/lib/quran/queries"
import { parseChapterId, parseReciterId } from "@/lib/quran/validation"
import { readWithRetry } from "@/lib/db/read-with-retry"

export const runtime = "nodejs"
export async function GET(request: NextRequest) {
  const reciter = parseReciterId(request.nextUrl.searchParams.get("reciterId"))
  const chapter = parseChapterId(request.nextUrl.searchParams.get("chapterId"))
  if (!reciter || !chapter) return NextResponse.json({ error: "Invalid recitation" }, { status: 400 })
  try {
    const item = await readWithRetry(() => getRecitationMetadata(reciter, chapter))
    if (!item) return NextResponse.json({ error: "Recitation unavailable" }, { status: 404 })
    const url = new URL(item.audio_url)
    if (url.protocol !== "https:" || url.hostname !== "download.quranicaudio.com" || url.port || url.username || url.password) return NextResponse.json({ error: "Unsupported audio source" }, { status: 400 })
    const headers = new Headers()
    const range = request.headers.get("range")
    if (range && /^bytes=\d+-\d*$/.test(range)) headers.set("Range", range)
    const response = await fetch(url, { headers, redirect: "error", signal: AbortSignal.any([request.signal, AbortSignal.timeout(120_000)]) })
    if (!response.ok && response.status !== 206) return NextResponse.json({ error: "Audio source unavailable" }, { status: 502 })
    const forwarded = new Headers({ "Content-Type": response.headers.get("content-type") ?? "audio/mpeg", "Cache-Control": "private, max-age=300" })
    for (const key of ["content-length", "content-range", "accept-ranges"]) { const value = response.headers.get(key); if (value) forwarded.set(key, value) }
    return new NextResponse(response.body, { status: response.status, headers: forwarded })
  } catch { return NextResponse.json({ error: "Audio source unavailable" }, { status: 502 }) }
}
