"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import {
  BookHeart,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { AdminPagination } from "@/components/admin/admin-pagination"
import { ConfirmDialog } from "@/components/admin/confirm-dialog"
import {
  TopicDialog,
  type TopicDialogMode,
} from "@/components/admin/topic-dialog"
import {
  deleteTopicAction,
  setTopicActiveAction,
} from "@/lib/admin/actions"
import { formatNumber } from "@/lib/format"
import type { AdminTopicListItem } from "@/lib/admin/types"

type DialogState = { mode: TopicDialogMode; id?: string } | null

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return new Intl.DateTimeFormat("ar-EG", {
    dateStyle: "medium",
  }).format(date)
}

export function TopicsManager({
  rows,
  total,
  page,
  totalPages,
  pageSize,
  q,
  status,
  categories,
  initialViewId,
  initialEditId,
  initialCreate,
}: {
  rows: AdminTopicListItem[]
  total: number
  page: number
  totalPages: number
  pageSize: number
  q: string
  status: string
  categories: string[]
  initialViewId?: string
  initialEditId?: string
  initialCreate?: boolean
}) {
  const router = useRouter()
  const [dialog, setDialog] = useState<DialogState>(() =>
    initialCreate
      ? { mode: "create" }
      : initialViewId
        ? { mode: "view", id: initialViewId }
        : initialEditId
          ? { mode: "edit", id: initialEditId }
          : null
  )
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string
    title: string
  } | null>(null)
  const [togglePending, setTogglePending] = useState<string | null>(null)
  const [qInput, setQInput] = useState(q)
  const [statusInput, setStatusInput] = useState(status || "all")
  const [filtering, startFiltering] = useTransition()

  function applyFilters(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const params = new URLSearchParams()
    if (qInput.trim()) params.set("q", qInput.trim())
    if (statusInput && statusInput !== "all") params.set("status", statusInput)
    const query = params.toString()
    startFiltering(() => {
      router.push(query ? `/admin/topics?${query}` : "/admin/topics")
    })
  }

  function clearFilters() {
    setQInput("")
    setStatusInput("all")
    startFiltering(() => router.push("/admin/topics"))
  }

  async function toggleActive(row: AdminTopicListItem) {
    setTogglePending(row.id)
    try {
      const result = await setTopicActiveAction(row.id, !row.isActive)
      if (result.error) toast.error(result.error)
      else {
        toast.success(result.success ?? "تم تحديث حالة الموضوع.")
        router.refresh()
      }
    } catch {
      toast.error("تعذر تحديث حالة الموضوع.")
    } finally {
      setTogglePending(null)
    }
  }

  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)
  const hasFilters = Boolean(q || status)

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-primary">محتوى الانتظار</p>
          <h1 className="mt-1 text-2xl font-bold">زاد الانتظار</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            اضغط على أي موضوع لقراءته، أو أضف وعدّل الموضوعات التي تظهر أثناء
            تجهيز الفيديو.
          </p>
        </div>
        <Button size="lg" onClick={() => setDialog({ mode: "create" })}>
          <Plus className="size-4" aria-hidden="true" />
          موضوع جديد
        </Button>
      </header>

      <form
        onSubmit={applyFilters}
        className="flex flex-wrap items-end gap-3 rounded-2xl border border-outline-variant bg-card p-4"
      >
        <div className="min-w-52 flex-1 space-y-1.5">
          <label
            htmlFor="topic-search"
            className="text-xs font-medium text-muted-foreground"
          >
            بحث في العنوان أو التصنيف أو النص
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="topic-search"
              name="q"
              value={qInput}
              onChange={(event) => setQInput(event.target.value)}
              placeholder="ابحث..."
              className="pr-9"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor="topic-status"
            className="text-xs font-medium text-muted-foreground"
          >
            الحالة
          </label>
          <Select value={statusInput} onValueChange={setStatusInput}>
            <SelectTrigger id="topic-status" className="w-full sm:w-36">
              <SelectValue placeholder="الكل" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">الكل</SelectItem>
                <SelectItem value="active">نشط</SelectItem>
                <SelectItem value="inactive">مخفي</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        <Button type="submit" variant="outline" disabled={filtering}>
          {filtering ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : null}
          تصفية
        </Button>
        {hasFilters ? (
          <Button
            type="button"
            variant="ghost"
            onClick={clearFilters}
            disabled={filtering}
          >
            مسح التصفية
          </Button>
        ) : null}
        <span className="ms-auto text-xs text-muted-foreground tabular-nums">
          {total === 0
            ? "لا توجد نتائج"
            : `عرض ${formatNumber(from)}–${formatNumber(to)} من ${formatNumber(total)} موضوع`}
        </span>
      </form>

      {rows.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-outline-variant bg-card px-6 py-12 text-center">
          <BookHeart className="size-6 text-primary" aria-hidden="true" />
          <p className="font-medium">لا توجد موضوعات مطابقة</p>
          <p className="text-sm text-muted-foreground">
            جرّب تعديل البحث أو أضف موضوعًا جديدًا.
          </p>
          <Button onClick={() => setDialog({ mode: "create" })}>
            <Plus className="size-4" aria-hidden="true" />
            إضافة موضوع
          </Button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-outline-variant bg-card">
          <Table>
            <TableHeader>
              <TableRow className="bg-surface-container-low/60 hover:bg-surface-container-low/60">
                <TableHead className="ps-4">الموضوع</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead>الترتيب</TableHead>
                <TableHead>آخر تعديل</TableHead>
                <TableHead className="pe-4 text-end">إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow
                  key={row.id}
                  className="cursor-pointer"
                  onClick={(event) => {
                    if (
                      (event.target as HTMLElement).closest(
                        "button, a, [role=checkbox]"
                      )
                    )
                      return
                    setDialog({ mode: "view", id: row.id })
                  }}
                >
                  <TableCell className="max-w-md min-w-64 py-3 whitespace-normal">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setDialog({ mode: "view", id: row.id })}
                      className="h-auto justify-start rounded-md p-0 text-start text-sm leading-6 font-semibold whitespace-normal hover:bg-transparent hover:text-primary"
                    >
                      {row.title}
                    </Button>
                    <p className="mt-0.5 line-clamp-2 text-xs leading-6 text-muted-foreground">
                      {row.excerpt}
                    </p>
                    <Badge variant="outline" className="mt-1.5">
                      {row.category}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={row.isActive ? "secondary" : "outline"}>
                      {row.isActive ? "نشط" : "مخفي"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground tabular-nums">
                    <span className="font-sans">{formatNumber(row.sortOrder)}</span>
                  </TableCell>
                  <TableCell className="text-xs whitespace-nowrap text-muted-foreground">
                    {formatDate(row.updatedAt)}
                  </TableCell>
                  <TableCell className="pe-4">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        title="تعديل"
                        aria-label={`تعديل ${row.title}`}
                        onClick={() =>
                          setDialog({ mode: "edit", id: row.id })
                        }
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        title={row.isActive ? "إخفاء" : "إظهار"}
                        aria-label={
                          row.isActive
                            ? `إخفاء ${row.title}`
                            : `إظهار ${row.title}`
                        }
                        disabled={togglePending === row.id}
                        onClick={() => void toggleActive(row)}
                      >
                        {togglePending === row.id ? (
                          <Loader2
                            className="size-4 animate-spin"
                            aria-hidden="true"
                          />
                        ) : row.isActive ? (
                          <EyeOff className="size-4" aria-hidden="true" />
                        ) : (
                          <Eye className="size-4" aria-hidden="true" />
                        )}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        title="حذف"
                        aria-label={`حذف ${row.title}`}
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() =>
                          setDeleteTarget({ id: row.id, title: row.title })
                        }
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <AdminPagination
        basePath="/admin/topics"
        searchParams={{
          q: q || undefined,
          status: status || undefined,
        }}
        page={page}
        totalPages={totalPages}
      />

      <TopicDialog
        key={dialog ? (dialog.id ?? "create") : "closed"}
        open={Boolean(dialog)}
        mode={dialog?.mode ?? "view"}
        topicId={dialog?.id ?? null}
        categories={categories}
        onOpenChange={(open) => {
          if (!open) setDialog(null)
        }}
        onEdit={() => {
          if (dialog?.id) setDialog({ mode: "edit", id: dialog.id })
        }}
        onSaved={(message) => {
          toast.success(message)
          setDialog(null)
          router.refresh()
        }}
        onRequestDelete={(topic) => setDeleteTarget(topic)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        title="حذف الموضوع نهائيًا؟"
        description={
          deleteTarget
            ? `سيتم حذف الموضوع «${deleteTarget.title}» نهائيًا، ولا يمكن التراجع عن ذلك.`
            : ""
        }
        onConfirm={async () => {
          if (!deleteTarget) return
          const target = deleteTarget
          const result = await deleteTopicAction(target.id)
          if (result.error) {
            toast.error(result.error)
            return
          }
          toast.success(result.success ?? "تم حذف الموضوع.")
          setDeleteTarget(null)
          setDialog(null)
          router.refresh()
        }}
      />
    </div>
  )
}
