import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { dbConfigured, getSql } from "@/lib/db"
import { CategoryManager } from "@/components/admin/category-manager"
import type { AdminCategory } from "@/lib/admin/types"

export const dynamic = "force-dynamic"
export const metadata = { title: "تصنيفات الوسائط" }

export default async function MediaCategoriesPage() {
  if (!dbConfigured()) {
    return <p className="text-sm text-destructive">DATABASE_URL غير مهيأ.</p>
  }
  const sql = getSql()
  const categories = (await sql`
    SELECT c.id, c.label, c.sort_order AS "sortOrder",
           (SELECT count(*)::int FROM wird.media_assets a WHERE a.category = c.id) AS "assetCount"
    FROM wird.media_categories c
    ORDER BY c.sort_order ASC, c.label ASC
  `) as AdminCategory[]

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/media"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary"
        >
          <ArrowRight className="size-3.5" aria-hidden="true" />
          رجوع إلى مكتبة الوسائط
        </Link>
        <h1 className="mt-2 text-2xl font-bold">تصنيفات الوسائط</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          نظّم مكتبة الخلفيات إلى أقسام تظهر داخل محرر الفيديو. لا يمكن حذف تصنيف يحتوي على وسائط.
        </p>
      </div>
      <CategoryManager categories={categories} />
    </div>
  )
}
