import { dbConfigured, getSql } from "@/lib/db"
import { TopicsManager } from "@/components/admin/topics-manager"
import type { AdminTopicListItem } from "@/lib/admin/types"

export const dynamic = "force-dynamic"

export const metadata = { title: "زاد الانتظار" }

const PAGE_SIZE = 10

export default async function AdminTopicsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string
    status?: string
    page?: string
    view?: string
    edit?: string
    new?: string
  }>
}) {
  const params = await searchParams
  const q = (params.q ?? "").trim().slice(0, 100)
  const status =
    params.status === "active" || params.status === "inactive"
      ? params.status
      : ""
  const requestedPage = Number(params.page)
  const rawPage =
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1

  if (!dbConfigured()) {
    return <p className="text-sm text-destructive">DATABASE_URL غير مهيأ.</p>
  }
  const sql = getSql()
  const searchPattern = `%${q}%`

  const countRows = await sql`
    SELECT count(*)::int AS count
    FROM wird.waiting_topics
    WHERE (${q} = '' OR title ILIKE ${searchPattern} OR category ILIKE ${searchPattern} OR body ILIKE ${searchPattern})
      AND (${status} = '' OR (${status} = 'active' AND is_active = true) OR (${status} = 'inactive' AND is_active = false))
  `
  const total = Number(
    (countRows[0] as { count?: number } | undefined)?.count ?? 0
  )
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const page = Math.min(rawPage, totalPages)
  const offset = (page - 1) * PAGE_SIZE

  const [rows, categoryRows] = await Promise.all([
    sql`
      SELECT id, category, title, LEFT(body, 180) AS excerpt, is_active,
             sort_order, updated_at
      FROM wird.waiting_topics
      WHERE (${q} = '' OR title ILIKE ${searchPattern} OR category ILIKE ${searchPattern} OR body ILIKE ${searchPattern})
        AND (${status} = '' OR (${status} = 'active' AND is_active = true) OR (${status} = 'inactive' AND is_active = false))
      ORDER BY sort_order ASC, updated_at DESC
      LIMIT ${PAGE_SIZE} OFFSET ${offset}
    `,
    sql`SELECT DISTINCT category FROM wird.waiting_topics ORDER BY category ASC`,
  ])

  const topics: AdminTopicListItem[] = (
    rows as Array<{
      id: string
      category: string
      title: string
      excerpt: string
      is_active: boolean
      sort_order: number
      updated_at: string
    }>
  ).map((row) => ({
    id: row.id,
    category: row.category,
    title: row.title,
    excerpt: row.excerpt,
    isActive: row.is_active,
    sortOrder: row.sort_order,
    updatedAt: String(row.updated_at ?? ""),
  }))

  const categories = (categoryRows as Array<{ category: string }>).map(
    (item) => item.category
  )

  return (
    <TopicsManager
      key={`${page}|${q}|${status}|${params.view ?? ""}|${params.edit ?? ""}|${params.new ?? ""}`}
      rows={topics}
      total={total}
      page={page}
      totalPages={totalPages}
      pageSize={PAGE_SIZE}
      q={q}
      status={status}
      categories={categories}
      initialViewId={params.view?.trim() || undefined}
      initialEditId={params.edit?.trim() || undefined}
      initialCreate={params.new === "1" || params.new === "true"}
    />
  )
}
