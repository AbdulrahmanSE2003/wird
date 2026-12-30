import { NextRequest, NextResponse } from "next/server"
import { getSql } from "@/lib/db"
import { readWithRetry } from "@/lib/db/read-with-retry"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  const previous = (request.nextUrl.searchParams.get("previous") ?? "").slice(
    0,
    80
  )
  try {
    const sql = getSql()
    const rows = await readWithRetry(
      () => sql`
      SELECT id, category, title, body, explanation, attribution, grade, reference,
             source_name AS "sourceName", source_url AS "sourceUrl"
      FROM wird.waiting_topics WHERE is_active = true AND id <> ${previous}
      ORDER BY random() LIMIT 1
    `
    )
    if (!rows.length)
      return NextResponse.json(
        { error: "لا توجد موضوعات متاحة الآن" },
        { status: 404 }
      )
    return NextResponse.json(
      { data: rows[0] },
      { headers: { "Cache-Control": "no-store" } }
    )
  } catch {
    return NextResponse.json(
      { error: "تعذر تحميل الموضوع، حاول مرة أخرى" },
      { status: 503 }
    )
  }
}
