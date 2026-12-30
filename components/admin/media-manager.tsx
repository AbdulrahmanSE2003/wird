"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Eye,
  EyeOff,
  Film,
  FolderCog,
  Link2,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  UploadCloud,
} from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { AdminPagination } from "@/components/admin/admin-pagination"
import { ConfirmDialog } from "@/components/admin/confirm-dialog"
import {
  MediaDialog,
  MediaPreview,
  type MediaDialogMode,
} from "@/components/admin/media-dialog"
import {
  deleteMediaAssetAction,
  setMediaActiveAction,
} from "@/lib/admin/actions"
import { EXISTING_MEDIA_ID_PATTERN } from "@/lib/media/upload"
import { formatDecimal, formatFileSize, formatNumber } from "@/lib/format"
import type {
  AdminCategory,
  AdminMediaListItem,
} from "@/lib/admin/types"

type DialogState = { mode: MediaDialogMode; id?: string } | null

const sourceLabels: Record<string, string> = {
  static: "أساسي",
  upload: "مرفوع",
  url: "رابط خارجي",
}

export function MediaManager({
  assets,
  categories,
  total,
  page,
  totalPages,
  pageSize,
  q,
  type,
  source,
  category,
  status,
  initialViewId,
  initialEditId,
  initialCreate,
}: {
  assets: AdminMediaListItem[]
  categories: AdminCategory[]
  total: number
  page: number
  totalPages: number
  pageSize: number
  q: string
  type: string
  source: string
  category: string
  status: string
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
    label: string
  } | null>(null)
  const [togglePending, setTogglePending] = useState<string | null>(null)
  const [qInput, setQInput] = useState(q)
  const [typeInput, setTypeInput] = useState(type || "all")
  const [sourceInput, setSourceInput] = useState(source || "all")
  const [categoryInput, setCategoryInput] = useState(category || "all")
  const [filtering, startFiltering] = useTransition()

  function applyFilters(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const params = new URLSearchParams()
    if (qInput.trim()) params.set("q", qInput.trim())
    if (typeInput !== "all") params.set("type", typeInput)
    if (sourceInput !== "all") params.set("source", sourceInput)
    if (categoryInput !== "all") params.set("category", categoryInput)
    if (status) params.set("status", status)
    const query = params.toString()
    startFiltering(() => {
      router.push(query ? `/admin/media?${query}` : "/admin/media")
    })
  }

  function clearFilters() {
    setQInput("")
    setTypeInput("all")
    setSourceInput("all")
    setCategoryInput("all")
    startFiltering(() => router.push("/admin/media"))
  }

  async function toggleActive(row: AdminMediaListItem) {
    setTogglePending(row.id)
    try {
      const result = await setMediaActiveAction(row.id, !row.isActive)
      if (result.error) toast.error(result.error)
      else {
        toast.success(result.success ?? "تم تحديث حالة الوسيط.")
        router.refresh()
      }
    } catch {
      toast.error("تعذر تحديث حالة الوسيط.")
    } finally {
      setTogglePending(null)
    }
  }

  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)
  const hasFilters = Boolean(q || type || source || category)

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-primary">مكتبة الخلفيات</p>
          <h1 className="mt-1 text-2xl font-bold">مكتبة الوسائط</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            اضغط على أي وسيط لمعاينته، أو أضف وعدّل واخفِ الصور والفيديوهات
            المتاحة داخل محرر «وِرْد».
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="lg">
            <Link href="/admin/media/categories">
              <FolderCog className="size-4" aria-hidden="true" />
              التصنيفات
            </Link>
          </Button>
          <Button size="lg" onClick={() => setDialog({ mode: "create" })}>
            <Plus className="size-4" aria-hidden="true" />
            إضافة وسيط
          </Button>
        </div>
      </header>

      <form
        onSubmit={applyFilters}
        className="flex flex-wrap items-end gap-3 rounded-2xl border border-outline-variant bg-card p-4"
      >
        <div className="min-w-52 flex-1 space-y-1.5">
          <label
            htmlFor="media-search"
            className="text-xs font-medium text-muted-foreground"
          >
            بحث بالاسم أو المعرّف
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="media-search"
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
            htmlFor="media-type"
            className="text-xs font-medium text-muted-foreground"
          >
            النوع
          </label>
          <Select value={typeInput} onValueChange={setTypeInput}>
            <SelectTrigger id="media-type" className="w-full sm:w-32">
              <SelectValue placeholder="الكل" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">الكل</SelectItem>
                <SelectItem value="image">صور</SelectItem>
                <SelectItem value="video">فيديو</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor="media-source"
            className="text-xs font-medium text-muted-foreground"
          >
            المصدر
          </label>
          <Select value={sourceInput} onValueChange={setSourceInput}>
            <SelectTrigger id="media-source" className="w-full sm:w-36">
              <SelectValue placeholder="الكل" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">الكل</SelectItem>
                <SelectItem value="static">أساسي</SelectItem>
                <SelectItem value="upload">مرفوع</SelectItem>
                <SelectItem value="url">رابط خارجي</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor="media-category"
            className="text-xs font-medium text-muted-foreground"
          >
            التصنيف
          </label>
          <Select value={categoryInput} onValueChange={setCategoryInput}>
            <SelectTrigger id="media-category" className="w-full sm:w-40">
              <SelectValue placeholder="الكل" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">الكل</SelectItem>
                {categories.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.label}
                  </SelectItem>
                ))}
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
            : `عرض ${formatNumber(from)}–${formatNumber(to)} من ${formatNumber(total)} وسيط`}
        </span>
      </form>

      {assets.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-outline-variant bg-card px-6 py-12 text-center">
          <Film className="size-6 text-primary" aria-hidden="true" />
          <p className="font-medium">لا توجد وسائط مطابقة</p>
          <p className="text-sm text-muted-foreground">
            جرّب تغيير عوامل التصفية أو أضف وسيطًا جديدًا.
          </p>
          <Button onClick={() => setDialog({ mode: "create" })}>
            <Plus className="size-4" aria-hidden="true" />
            إضافة وسيط
          </Button>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {assets.map((asset) => (
            <li key={asset.id}>
              <Card className="h-full gap-0 overflow-hidden py-0">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setDialog({ mode: "view", id: asset.id })}
                  aria-label={`معاينة ${asset.label}`}
                  className="relative block aspect-video h-auto w-full overflow-hidden rounded-none bg-video-canvas p-0 text-start hover:bg-transparent active:scale-100"
                >
                  <MediaPreview asset={asset} />
                  <span className="pointer-events-none absolute top-2 right-2 flex flex-wrap gap-1.5">
                    <Badge
                      variant={
                        asset.isActive && asset.status === "ready"
                          ? "secondary"
                          : "outline"
                      }
                      className="bg-card/90 backdrop-blur-sm"
                    >
                      {asset.isActive && asset.status === "ready"
                        ? "ظاهر"
                        : asset.status === "uploading"
                          ? "قيد الرفع"
                          : "مخفي"}
                    </Badge>
                    <Badge
                      variant="outline"
                      className="bg-card/90 backdrop-blur-sm"
                    >
                      {asset.type === "video" ? "فيديو" : "صورة"}
                    </Badge>
                  </span>
                </Button>

                <CardHeader className="px-4 pt-4 pb-0">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setDialog({ mode: "view", id: asset.id })}
                    className="h-auto w-full justify-start rounded-md p-0 text-start text-sm font-semibold hover:bg-transparent hover:text-primary"
                  >
                    <span className="line-clamp-1">{asset.label}</span>
                  </Button>
                  <p
                    className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground"
                    dir="ltr"
                  >
                    {asset.id}
                  </p>
                </CardHeader>

                <CardContent className="flex-1 gap-2 px-4 py-3">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                    <span>
                      {categories.find((item) => item.id === asset.category)
                        ?.label ?? asset.category}
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      {asset.sourceKind === "url" ? (
                        <Link2 className="size-3" aria-hidden="true" />
                      ) : asset.sourceKind === "upload" ? (
                        <UploadCloud className="size-3" aria-hidden="true" />
                      ) : null}
                      {sourceLabels[asset.sourceKind]}
                    </span>
                    {asset.type === "video" && asset.duration ? (
                      <>
                        <span>•</span>
                        <span>
                          {formatDecimal(asset.duration, 1)} ثانية
                        </span>
                      </>
                    ) : null}
                    {asset.fileSize ? (
                      <>
                        <span>•</span>
                        <span>{formatFileSize(asset.fileSize)}</span>
                      </>
                    ) : null}
                    <span>•</span>
                    <span>ترتيب {formatNumber(asset.sortOrder)}</span>
                  </div>
                </CardContent>

                <CardFooter className="mt-auto flex-wrap gap-1 border-t border-outline-variant px-3 py-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    title="معاينة"
                    aria-label={`معاينة ${asset.label}`}
                    onClick={() => setDialog({ mode: "view", id: asset.id })}
                  >
                    <Eye className="size-4" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    title="تعديل"
                    aria-label={`تعديل ${asset.label}`}
                    onClick={() => setDialog({ mode: "edit", id: asset.id })}
                  >
                    <Pencil className="size-4" aria-hidden="true" />
                  </Button>
                  {asset.status === "ready" && EXISTING_MEDIA_ID_PATTERN.test(asset.id) ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      title={asset.isActive ? "إخفاء" : "إظهار"}
                      aria-label={
                        asset.isActive
                          ? `إخفاء ${asset.label}`
                          : `إظهار ${asset.label}`
                      }
                      disabled={togglePending === asset.id}
                      onClick={() => void toggleActive(asset)}
                    >
                      {togglePending === asset.id ? (
                        <Loader2
                          className="size-4 animate-spin"
                          aria-hidden="true"
                        />
                      ) : asset.isActive ? (
                        <EyeOff className="size-4" aria-hidden="true" />
                      ) : (
                        <Eye className="size-4" aria-hidden="true" />
                      )}
                    </Button>
                  ) : null}
                  {EXISTING_MEDIA_ID_PATTERN.test(asset.id) ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      title="حذف"
                      aria-label={`حذف ${asset.label}`}
                      className="ms-auto text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={() =>
                        setDeleteTarget({ id: asset.id, label: asset.label })
                      }
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </Button>
                  ) : null}
                </CardFooter>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <AdminPagination
        basePath="/admin/media"
        searchParams={{
          q: q || undefined,
          type: type || undefined,
          source: source || undefined,
          category: category || undefined,
          status: status || undefined,
        }}
        page={page}
        totalPages={totalPages}
      />

      <MediaDialog
        key={dialog ? (dialog.id ?? "create") : "closed"}
        open={Boolean(dialog)}
        mode={dialog?.mode ?? "view"}
        assetId={dialog?.id ?? null}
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
        onRequestDelete={(asset) =>
          setDeleteTarget({ id: asset.id, label: asset.label })
        }
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        title="حذف الوسيط نهائيًا؟"
        description={
          deleteTarget
            ? `سيتم حذف «${deleteTarget.label}» نهائيًا. سيختفي من المحرر، ولا يمكن التراجع عن الحذف.`
            : ""
        }
        onConfirm={async () => {
          if (!deleteTarget) return
          const target = deleteTarget
          const result = await deleteMediaAssetAction(target.id)
          if (result.error) {
            toast.error(result.error)
            return
          }
          toast.success(result.success ?? "تم حذف الوسيط.")
          setDeleteTarget(null)
          setDialog(null)
          router.refresh()
        }}
      />
    </div>
  )
}
