import { dbConfigured, getSql } from "@/lib/db"
import { MediaManager } from "@/components/admin/media-manager"
import type { AdminCategory, AdminMediaListItem } from "@/lib/admin/types"

export const dynamic = "force-dynamic"
export const metadata = { title: "مكتبة الوسائط" }

const PAGE_SIZE = 12

type AssetDbRow = {
  id: string
  label: string
  category: string
  type: "image" | "video"
  source_kind: "static" | "url" | "upload"
  src: string
  duration: string | number | null
  is_active: boolean
  sort_order: number
  status: "uploading" | "ready"
  file_size: string | number | null
}

export default async function AdminMediaPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string
    type?: string
    source?: string
    category?: string
    status?: string
    page?: string
    view?: string
    edit?: string
    new?: string
  }>
}) {
  const params = await searchParams
  const q = (params.q ?? "").trim().slice(0, 100)
  const type =
    params.type === "image" || params.type === "video" ? params.type : ""
  const source =
    params.source === "static" ||
    params.source === "upload" ||
    params.source === "url"
      ? params.source
      : ""
  const category = (params.category ?? "").trim().slice(0, 60)
  const status = params.status === "uploading" ? "uploading" : ""
  const requestedPage = Number(params.page)
  const rawPage =
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1

  if (!dbConfigured()) {
    return <p className="text-sm text-destructive">DATABASE_URL غير مهيأ.</p>
  }
  const sql = getSql()
  const pattern = `%${q}%`

  const [countRows, categoryRows] = await Promise.all([
    sql`
      SELECT count(*)::int AS count
      FROM wird.media_assets a
      WHERE (${q} = '' OR a.label ILIKE ${pattern} OR a.id ILIKE ${pattern})
        AND (${type} = '' OR a.type = ${type})
        AND (${source} = '' OR a.source_kind = ${source})
        AND (${category} = '' OR a.category = ${category})
        AND (${status} = '' OR a.status = ${status})
    `,
    sql`
      SELECT c.id, c.label, c.sort_order AS "sortOrder",
             (SELECT count(*)::int FROM wird.media_assets a WHERE a.category = c.id) AS "assetCount"
      FROM wird.media_categories c
      ORDER BY c.sort_order ASC, c.label ASC
    `,
  ])
  const total = Number(
    (countRows[0] as { count?: number } | undefined)?.count ?? 0
  )
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const page = Math.min(rawPage, totalPages)
  const offset = (page - 1) * PAGE_SIZE

  const rows = await sql`
    SELECT a.id, a.label, a.category, a.type, a.source_kind, a.src,
           a.duration, a.is_active, a.sort_order, a.status, a.file_size
    FROM wird.media_assets a
    WHERE (${q} = '' OR a.label ILIKE ${pattern} OR a.id ILIKE ${pattern})
      AND (${type} = '' OR a.type = ${type})
      AND (${source} = '' OR a.source_kind = ${source})
      AND (${category} = '' OR a.category = ${category})
      AND (${status} = '' OR a.status = ${status})
    ORDER BY a.sort_order ASC, a.created_at DESC
    LIMIT ${PAGE_SIZE} OFFSET ${offset}
  `

  const assets: AdminMediaListItem[] = (rows as AssetDbRow[]).map((row) => ({
    id: row.id,
    label: row.label,
    category: row.category,
    type: row.type,
    sourceKind: row.source_kind,
    src: row.src,
    duration: row.duration == null ? null : Number(row.duration),
    isActive: row.is_active,
    sortOrder: row.sort_order,
    status: row.status,
    fileSize: row.file_size == null ? null : Number(row.file_size),
  }))
  const categories = categoryRows as AdminCategory[]

  return (
    <MediaManager
      key={`${page}|${q}|${type}|${source}|${category}|${status}|${params.view ?? ""}|${params.edit ?? ""}|${params.new ?? ""}`}
      assets={assets}
      categories={categories}
      total={total}
      page={page}
      totalPages={totalPages}
      pageSize={PAGE_SIZE}
      q={q}
      type={type}
      source={source}
      category={category}
      status={status}
      initialViewId={params.view?.trim() || undefined}
      initialEditId={params.edit?.trim() || undefined}
      initialCreate={params.new === "1" || params.new === "true"}
    />
  )
}
