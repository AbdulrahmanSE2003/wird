import { NextRequest, NextResponse } from "next/server"
import { getSql } from "@/lib/db"
import { getAdminSession } from "@/lib/admin/auth"
import { readWithRetry } from "@/lib/db/read-with-retry"
import { MEDIA_CHUNK_SIZE, MEDIA_ID_PATTERN } from "@/lib/media/upload"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type AssetFileRow = {
  is_active: boolean
  file_mime: string
  file_size: string | number
  updated_at: string
}

function parseRange(
  header: string | null,
  total: number
): { start: number; end: number } | "invalid" | null {
  if (!header) return null
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim())
  if (!match) return "invalid"
  const [, startRaw, endRaw] = match
  if (!startRaw && !endRaw) return "invalid"
  if (!startRaw) {
    const suffix = Number(endRaw)
    if (!Number.isFinite(suffix) || suffix <= 0) return "invalid"
    const start = Math.max(0, total - suffix)
    return { start, end: total - 1 }
  }
  const start = Number(startRaw)
  if (!Number.isFinite(start) || start < 0 || start >= total) return "invalid"
  const end = endRaw
    ? Math.min(total - 1, Number(endRaw))
    : total - 1
  if (!Number.isFinite(end) || end < start) return "invalid"
  return { start, end }
}

async function handle(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
  includeBody: boolean
) {
  const { id } = await context.params
  if (!MEDIA_ID_PATTERN.test(id)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }
  const sql = getSql()
  let rows: AssetFileRow[]
  try {
    rows = (await readWithRetry(
      () => sql`
        SELECT is_active, file_mime, file_size, updated_at
        FROM wird.media_assets
        WHERE id = ${id} AND source_kind = 'upload' AND status = 'ready'
        LIMIT 1
      `
    )) as AssetFileRow[]
  } catch {
    return NextResponse.json({ error: "Unavailable" }, { status: 503 })
  }
  if (!rows.length) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }
  const asset = rows[0]
  if (!asset.is_active && !(await getAdminSession())) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }
  const total = Number(asset.file_size)
  const mime = asset.file_mime || "application/octet-stream"
  const etag = `"${id}-${new Date(asset.updated_at).getTime()}"`
  const baseHeaders: Record<string, string> = {
    "Content-Type": mime,
    "Accept-Ranges": "bytes",
    ETag: etag,
    "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    "X-Content-Type-Options": "nosniff",
    "Content-Disposition": "inline",
  }

  if (request.headers.get("if-none-match") === etag) {
    return new NextResponse(null, { status: 304, headers: baseHeaders })
  }

  const range = parseRange(request.headers.get("range"), total)
  if (range === "invalid") {
    return new NextResponse(null, {
      status: 416,
      headers: { ...baseHeaders, "Content-Range": `bytes */${total}` },
    })
  }
  const start = range ? range.start : 0
  const end = range ? range.end : total - 1
  const length = end - start + 1
  const headers: Record<string, string> = {
    ...baseHeaders,
    "Content-Length": String(length),
  }
  if (range) headers["Content-Range"] = `bytes ${start}-${end}/${total}`

  if (!includeBody) {
    return new NextResponse(null, { status: range ? 206 : 200, headers })
  }

  const firstChunk = Math.floor(start / MEDIA_CHUNK_SIZE)
  const lastChunk = Math.floor(end / MEDIA_CHUNK_SIZE)
  const chunkRows = await readWithRetry(
    () => sql`
      SELECT chunk_index, data FROM wird.media_chunks
      WHERE asset_id = ${id} AND chunk_index BETWEEN ${firstChunk} AND ${lastChunk}
      ORDER BY chunk_index ASC
    `
  )
  const buffers: Buffer[] = []
  for (const row of chunkRows as Array<{ chunk_index: number; data: string }>) {
    buffers.push(Buffer.from(row.data, "base64"))
  }
  const combined = Buffer.concat(buffers)
  const sliceStart = start - firstChunk * MEDIA_CHUNK_SIZE
  const body = combined.subarray(sliceStart, sliceStart + length)
  if (body.length !== length) {
    return NextResponse.json({ error: "File is incomplete" }, { status: 500 })
  }
  return new NextResponse(new Uint8Array(body), {
    status: range ? 206 : 200,
    headers,
  })
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return handle(request, context, true)
}

export async function HEAD(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return handle(request, context, false)
}
