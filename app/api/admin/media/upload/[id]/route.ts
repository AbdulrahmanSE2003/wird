import { NextResponse } from "next/server"
import { getAdminSession, isSameOriginRequest } from "@/lib/admin/auth"
import { getSql } from "@/lib/db"
import { MEDIA_ID_PATTERN } from "@/lib/media/upload"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function DELETE(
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
  await sql`
    DELETE FROM wird.media_assets
    WHERE id = ${id} AND source_kind = 'upload' AND status = 'uploading'
  `
  return NextResponse.json({ ok: true })
}
