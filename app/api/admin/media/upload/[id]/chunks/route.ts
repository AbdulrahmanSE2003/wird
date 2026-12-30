import { NextRequest, NextResponse } from "next/server"
import { getAdminSession, isSameOriginRequest } from "@/lib/admin/auth"
import { getSql } from "@/lib/db"
import {
  MEDIA_CHUNK_SIZE,
  MEDIA_ID_PATTERN,
  matchesMagicBytes,
} from "@/lib/media/upload"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSameOriginRequest(request))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { id } = await context.params
  if (!MEDIA_ID_PATTERN.test(id))
    return NextResponse.json({ error: "معرّف غير صالح" }, { status: 400 })

  const index = Number(request.nextUrl.searchParams.get("index"))
  const sql = getSql()
  const rows = await sql`
    SELECT source_kind, status, chunk_count, file_mime
    FROM wird.media_assets WHERE id = ${id} LIMIT 1
  `
  if (!rows.length)
    return NextResponse.json({ error: "الوسيط غير موجود" }, { status: 404 })
  const asset = rows[0] as {
    source_kind: string
    status: string
    chunk_count: number
    file_mime: string
  }
  if (asset.source_kind !== "upload" || asset.status !== "uploading")
    return NextResponse.json({ error: "الرفع غير متاح لهذا الوسيط" }, { status: 409 })
  if (!Number.isInteger(index) || index < 0 || index >= Number(asset.chunk_count))
    return NextResponse.json({ error: "رقم الجزء غير صالح" }, { status: 400 })

  const bytes = new Uint8Array(await request.arrayBuffer())
  if (bytes.length === 0 || bytes.length > MEDIA_CHUNK_SIZE)
    return NextResponse.json({ error: "حجم الجزء غير صالح" }, { status: 400 })
  if (index === 0 && !matchesMagicBytes(asset.file_mime, bytes))
    return NextResponse.json({ error: "محتوى الملف لا يطابق نوعه" }, { status: 400 })

  const data = Buffer.from(bytes).toString("base64")
  await sql`
    INSERT INTO wird.media_chunks (asset_id, chunk_index, data)
    VALUES (${id}, ${index}, ${data})
    ON CONFLICT (asset_id, chunk_index) DO UPDATE SET
      data = EXCLUDED.data,
      created_at = now()
  `
  return NextResponse.json({ ok: true, index })
}
