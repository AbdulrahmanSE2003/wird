import { NextRequest, NextResponse } from "next/server"
import { getAdminSession, isSameOriginRequest, createCryptoId } from "@/lib/admin/auth"
import { getSql } from "@/lib/db"
import {
  MEDIA_CHUNK_SIZE,
  chunkCountForSize,
  matchesMagicBytes,
  maxBytesForMime,
  mediaTypeFromMime,
} from "@/lib/media/upload"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 })
  }

  const label = typeof body.label === "string" ? body.label.trim() : ""
  const category = typeof body.category === "string" ? body.category.trim() : ""
  const fileMime = typeof body.fileMime === "string" ? body.fileMime.trim() : ""
  const fileName = typeof body.fileName === "string" ? body.fileName.trim().slice(0, 200) : ""
  const fileSize = Number(body.fileSize)
  const duration = body.duration == null ? null : Number(body.duration)
  const isActive = body.isActive !== false
  const rawChunkPreview = typeof body.firstChunkBase64 === "string" ? body.firstChunkBase64 : ""

  if (!label || label.length > 120)
    return NextResponse.json({ error: "الاسم مطلوب (حتى 120 حرفًا)" }, { status: 400 })
  if (!category)
    return NextResponse.json({ error: "التصنيف مطلوب" }, { status: 400 })
  const type = mediaTypeFromMime(fileMime)
  if (!type)
    return NextResponse.json(
      { error: "نوع الملف غير مدعوم. الصور: JPG/PNG/WebP، الفيديو: MP4/WebM" },
      { status: 400 }
    )
  if (!fileName) return NextResponse.json({ error: "اسم الملف مطلوب" }, { status: 400 })
  if (!Number.isFinite(fileSize) || fileSize <= 0)
    return NextResponse.json({ error: "حجم الملف غير صالح" }, { status: 400 })
  if (fileSize > maxBytesForMime(fileMime))
    return NextResponse.json({ error: "حجم الملف أكبر من الحد المسموح" }, { status: 413 })
  if (duration != null && (!Number.isFinite(duration) || duration <= 0 || duration > 600))
    return NextResponse.json({ error: "مدة الفيديو غير صالحة" }, { status: 400 })
  if (!rawChunkPreview)
    return NextResponse.json({ error: "بيانات الملف غير مكتملة" }, { status: 400 })
  const firstBytes = Buffer.from(rawChunkPreview, "base64")
  if (firstBytes.length === 0 || firstBytes.length > MEDIA_CHUNK_SIZE)
    return NextResponse.json({ error: "بيانات الملف غير صالحة" }, { status: 400 })
  if (!matchesMagicBytes(fileMime, new Uint8Array(firstBytes)))
    return NextResponse.json({ error: "محتوى الملف لا يطابق نوعه" }, { status: 400 })

  const sql = getSql()
  const categoryExists = await sql`
    SELECT 1 FROM wird.media_categories WHERE id = ${category} LIMIT 1
  `
  if (!categoryExists.length)
    return NextResponse.json({ error: "التصنيف المختار غير موجود" }, { status: 400 })

  const id = createCryptoId("media")
  const chunkCount = chunkCountForSize(fileSize)
  await sql`
    INSERT INTO wird.media_assets
      (id, label, category, type, source_kind, src, duration, is_active,
       sort_order, status, file_name, file_mime, file_size, chunk_count)
    VALUES
      (${id}, ${label}, ${category}, ${type}, 'upload', '', ${type === "video" ? duration : null},
       ${isActive},
       (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM wird.media_assets),
       'uploading', ${fileName}, ${fileMime}, ${fileSize}, ${chunkCount})
  `
  return NextResponse.json({ id, chunkCount, chunkSize: MEDIA_CHUNK_SIZE }, { status: 201 })
}
