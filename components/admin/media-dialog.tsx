"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import {
  ExternalLink,
  Film,
  ImageIcon,
  Loader2,
  Pencil,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { AlertToast } from "@/components/shared/alert-toast"
import { MediaEditForm } from "@/components/admin/media-edit-form"
import { MediaNewTabs } from "@/components/admin/media-new-tabs"
import { getMediaAssetForAdmin } from "@/lib/admin/queries"
import { formatDecimal, formatFileSize } from "@/lib/format"
import type { AdminCategory, AdminMediaAsset } from "@/lib/admin/types"

export type MediaDialogMode = "view" | "edit" | "create"

const sourceLabels: Record<string, string> = {
  static: "أساسي",
  upload: "مرفوع",
  url: "رابط خارجي",
}

function formatMb(bytes: number | null) {
  if (!bytes) return "—"
  return formatFileSize(bytes)
}

function formatDate(value?: string) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return new Intl.DateTimeFormat("ar-EG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)
}

export function MediaPreview({
  asset,
  controls = false,
  className = "object-cover",
}: {
  asset: Pick<AdminMediaAsset, "type" | "sourceKind" | "src" | "label" | "status">
  controls?: boolean
  className?: string
}) {
  if (asset.status === "uploading") {
    return (
      <div className="flex size-full items-center justify-center gap-2 text-xs text-on-video-canvas/70">
        <UploadCloud className="size-5" aria-hidden="true" />
        رفع غير مكتمل
      </div>
    )
  }
  if (!asset.src) {
    return (
      <div className="flex size-full items-center justify-center text-on-video-canvas/70">
        {asset.type === "video" ? (
          <Film className="size-8" aria-hidden="true" />
        ) : (
          <ImageIcon className="size-8" aria-hidden="true" />
        )}
      </div>
    )
  }
  if (asset.type === "image") {
    return (
      <Image
        src={asset.src}
        alt={asset.label}
        fill
        unoptimized
        sizes="(max-width: 640px) 100vw, 33vw"
        className={className}
      />
    )
  }
  if (
    asset.sourceKind === "upload" ||
    asset.src.endsWith(".mp4") ||
    asset.src.endsWith(".webm")
  ) {
    return (
      <video
        src={asset.src}
        controls={controls}
        muted={!controls}
        playsInline
        preload="metadata"
        className={`size-full ${className}`}
      />
    )
  }
  return (
    <div className="flex size-full items-center justify-center text-on-video-canvas/70">
      <Film className="size-8" aria-hidden="true" />
    </div>
  )
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <dt className="shrink-0 text-xs text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-end text-xs font-medium break-words">
        {children}
      </dd>
    </div>
  )
}

export function MediaDialog({
  open,
  mode,
  assetId,
  categories,
  onOpenChange,
  onEdit,
  onSaved,
  onRequestDelete,
}: {
  open: boolean
  mode: MediaDialogMode
  assetId: string | null
  categories: AdminCategory[]
  onOpenChange: (open: boolean) => void
  onEdit: () => void
  onSaved: (message: string) => void
  onRequestDelete: (asset: { id: string; label: string }) => void
}) {
  const [loaded, setLoaded] = useState<{
    id: string
    asset?: AdminMediaAsset
    error?: string
  } | null>(null)

  useEffect(() => {
    if (!open || !assetId) return
    let active = true
    getMediaAssetForAdmin(assetId)
      .then((result) => {
        if (!active) return
        setLoaded(
          result.asset
            ? { id: assetId, asset: result.asset }
            : {
                id: assetId,
                error: result.error ?? "تعذر تحميل بيانات الوسيط.",
              }
        )
      })
      .catch(() => {
        if (active) {
          setLoaded({
            id: assetId,
            error: "تعذر تحميل بيانات الوسيط.",
          })
        }
      })
    return () => {
      active = false
    }
  }, [open, assetId])

  const result = loaded && loaded.id === assetId ? loaded : null
  const current = result?.asset ?? null
  const loadError = result?.error ?? ""
  const isCreate = mode === "create"
  const isLoading = !isCreate && Boolean(assetId) && !result
  const categoryLabel = current
    ? (categories.find((item) => item.id === current.category)?.label ??
      current.category)
    : ""

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        dir="rtl"
        className={
          mode === "view"
            ? "flex max-h-[90dvh] w-[calc(100%-1.5rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl"
            : "flex max-h-[92dvh] w-[calc(100%-1.5rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl"
        }
      >
        <DialogHeader className="shrink-0 gap-1.5 border-b border-outline-variant bg-primary-container/45 px-5 py-5 pe-14 sm:px-6">
          <DialogTitle className="text-lg font-bold">
            {isCreate
              ? "إضافة وسيط جديد"
              : mode === "edit"
                ? "تعديل الوسيط"
                : "معاينة الوسيط"}
          </DialogTitle>
          <DialogDescription className="text-xs leading-6 sm:text-sm">
            {isCreate
              ? "ارفع صورة أو فيديو من جهازك، أو أضف رابطًا خارجيًا مباشرًا. سيظهر الوسيط في المحرر مباشرة بعد الحفظ."
              : mode === "edit"
                ? "عدّل بيانات الوسيط ثم احفظ التغييرات."
                : "راجع تفاصيل الوسيط، أو انتقل لتعديله من الزر بالأسفل."}
          </DialogDescription>
        </DialogHeader>

        {isCreate ? (
          <MediaNewTabs categories={categories} onDone={onSaved} />
        ) : isLoading ? (
          <div className="flex min-h-56 flex-col items-center justify-center gap-3 p-8 text-sm text-muted-foreground">
            <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
            <span>جارٍ تحميل بيانات الوسيط...</span>
          </div>
        ) : loadError ? (
          <div className="space-y-4 p-6">
            <AlertToast message={loadError} variant="error" />
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              إغلاق
            </Button>
          </div>
        ) : current && mode === "edit" ? (
          <MediaEditForm
            key={`edit-${current.id}`}
            asset={current}
            categories={categories}
            onCancel={() => onOpenChange(false)}
            onSaved={onSaved}
          />
        ) : current ? (
          <>
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-outline-variant bg-video-canvas">
                <MediaPreview
                  asset={current}
                  controls
                  className={current.type === "video" ? "object-contain" : "object-cover"}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">
                  {current.type === "video" ? "فيديو" : "صورة"}
                </Badge>
                <Badge
                  variant={
                    current.isActive && current.status === "ready"
                      ? "secondary"
                      : "outline"
                  }
                >
                  {current.isActive && current.status === "ready"
                    ? "ظاهر في المكتبة"
                    : current.status === "uploading"
                      ? "قيد الرفع"
                      : "مخفي"}
                </Badge>
                <Badge variant="ghost">{categoryLabel}</Badge>
              </div>

              <div>
                <h2 className="text-lg leading-8 font-bold">{current.label}</h2>
                <p className="mt-0.5 text-[11px] text-muted-foreground" dir="ltr">
                  {current.id}
                </p>
              </div>

              <Separator />

              <dl className="divide-y divide-outline-variant/60">
                <DetailRow label="المصدر">{sourceLabels[current.sourceKind]}</DetailRow>
                <DetailRow label="الترتيب">{current.sortOrder}</DetailRow>
                {current.duration ? (
                  <DetailRow label="المدة">
                    <span dir="ltr">{formatDecimal(current.duration, 2)} ثانية</span>
                  </DetailRow>
                ) : null}
                {current.fileSize ? (
                  <DetailRow label="الحجم">
                    <span dir="ltr">{formatMb(current.fileSize)}</span>
                  </DetailRow>
                ) : null}
                {current.fileName ? (
                  <DetailRow label="اسم الملف">
                    <span dir="ltr">{current.fileName}</span>
                  </DetailRow>
                ) : null}
                {current.fileMime ? (
                  <DetailRow label="نوع الملف">
                    <span dir="ltr">{current.fileMime}</span>
                  </DetailRow>
                ) : null}
                <DetailRow label="آخر تعديل">
                  {formatDate(current.updatedAt)}
                </DetailRow>
                {current.sourceKind === "url" ? (
                  <DetailRow label="الرابط المباشر">
                    <a
                      href={current.src}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex max-w-full items-center gap-1 text-primary hover:underline"
                      dir="ltr"
                    >
                      <span className="truncate">{current.src}</span>
                      <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
                    </a>
                  </DetailRow>
                ) : null}
              </dl>
            </div>

            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-outline-variant bg-surface-container-low/60 px-5 py-4 sm:px-6">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() =>
                  onRequestDelete({ id: current.id, label: current.label })
                }
              >
                <Trash2 className="size-4" aria-hidden="true" />
                حذف
              </Button>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                >
                  <X className="size-4" aria-hidden="true" />
                  إغلاق
                </Button>
                <Button type="button" onClick={onEdit}>
                  <Pencil className="size-4" aria-hidden="true" />
                  تعديل الوسيط
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex min-h-40 items-center justify-center p-6 text-sm text-muted-foreground">
            <Film className="me-2 size-4 text-primary" aria-hidden="true" />
            لا توجد بيانات لعرضها.
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
