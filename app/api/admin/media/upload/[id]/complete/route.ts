import { NextResponse } from "next/server"
import { getAdminSession, isSameOriginRequest } from "@/lib/admin/auth"
import { getSql } from "@/lib/db"
import { MEDIA_ID_PATTERN } from "@/lib/media/upload"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSameOriginRequest(request))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { id } = await context.params
  if (!MEDIA_ID_PATTERN.test(id))
    return NextResponse.json({ error: "معرّف غير صالح" }, { status: 400 })

  const sql = getSql()
  const rows = await sql`
    SELECT source_kind, status, chunk_count
    FROM wird.media_assets WHERE id = ${id} LIMIT 1
  `
  if (!rows.length)
    return NextResponse.json({ error: "الوسيط غير موجود" }, { status: 404 })
  const asset = rows[0] as {
    source_kind: string
    status: string
    chunk_count: number
  }
  if (asset.source_kind !== "upload" || asset.status !== "uploading")
    return NextResponse.json({ error: "الرفع غير متاح لهذا الوسيط" }, { status: 409 })

  const countRows = await sql`
    SELECT count(*)::int AS count FROM wird.media_chunks WHERE asset_id = ${id}
  `
  if (Number(countRows[0]?.count ?? 0) !== Number(asset.chunk_count))
    return NextResponse.json({ error: "لم تصل كل أجزاء الملف بعد" }, { status: 409 })

  await sql`
    UPDATE wird.media_assets
    SET status = 'ready', src = ${`/api/media/file/${id}`}, updated_at = now()
    WHERE id = ${id}
  `
  return NextResponse.json({ ok: true, id })
}
