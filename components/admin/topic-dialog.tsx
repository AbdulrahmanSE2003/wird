"use client"

import { useEffect, useState } from "react"
import {
  BookHeart,
  CalendarDays,
  ExternalLink,
  Loader2,
  Pencil,
  Trash2,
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
import { TopicForm } from "@/components/admin/topic-form"
import {
  createTopicAction,
  updateTopicAction,
} from "@/lib/admin/actions"
import { getTopicForAdmin } from "@/lib/admin/queries"
import type { AdminTopic } from "@/lib/admin/types"

export type TopicDialogMode = "view" | "edit" | "create"

function formatDate(value?: string) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return new Intl.DateTimeFormat("ar-EG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)
}

function DetailBlock({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <h3 className="text-xs font-semibold text-primary">{label}</h3>
      <div className="text-sm leading-7 whitespace-pre-wrap text-on-surface-variant">
        {children}
      </div>
    </div>
  )
}

export function TopicDialog({
  open,
  mode,
  topicId,
  categories,
  onOpenChange,
  onEdit,
  onSaved,
  onRequestDelete,
}: {
  open: boolean
  mode: TopicDialogMode
  topicId: string | null
  categories: string[]
  onOpenChange: (open: boolean) => void
  onEdit: () => void
  onSaved: (message: string) => void
  onRequestDelete: (topic: { id: string; title: string }) => void
}) {
  const [loaded, setLoaded] = useState<{
    id: string
    topic?: AdminTopic
    error?: string
  } | null>(null)

  useEffect(() => {
    if (!open || !topicId) return
    let active = true
    getTopicForAdmin(topicId)
      .then((result) => {
        if (!active) return
        setLoaded(
          result.topic
            ? { id: topicId, topic: result.topic }
            : {
                id: topicId,
                error: result.error ?? "تعذر تحميل بيانات الموضوع.",
              }
        )
      })
      .catch(() => {
        if (active) {
          setLoaded({
            id: topicId,
            error: "تعذر تحميل بيانات الموضوع.",
          })
        }
      })
    return () => {
      active = false
    }
  }, [open, topicId])

  const result = loaded && loaded.id === topicId ? loaded : null
  const current = result?.topic ?? null
  const loadError = result?.error ?? ""
  const isCreate = mode === "create"
  const isLoading = !isCreate && Boolean(topicId) && !result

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
          <DialogTitle className="flex items-center gap-2 text-lg font-bold">
            {isCreate
              ? "إضافة موضوع جديد"
              : mode === "edit"
                ? "تعديل الموضوع"
                : "تفاصيل الموضوع"}
          </DialogTitle>
          <DialogDescription className="text-xs leading-6 sm:text-sm">
            {isCreate
              ? "املأ بيانات الحديث والشرح والمصدر ليظهر ضمن «زاد الانتظار»."
              : mode === "edit"
                ? "عدّل بيانات الموضوع ثم احفظ التغييرات."
                : "اقرأ الموضوع كاملًا، أو انتقل لتعديله من الزر بالأسفل."}
          </DialogDescription>
        </DialogHeader>

        {isCreate ? (
          <TopicForm
            key="create-topic"
            action={createTopicAction}
            categories={categories}
            onSaved={onSaved}
            onCancel={() => onOpenChange(false)}
          />
        ) : isLoading ? (
          <div className="flex min-h-56 flex-col items-center justify-center gap-3 p-8 text-sm text-muted-foreground">
            <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
            <span>جارٍ تحميل بيانات الموضوع...</span>
          </div>
        ) : loadError ? (
          <div className="space-y-4 p-6">
            <AlertToast message={loadError} variant="error" />
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              إغلاق
            </Button>
          </div>
        ) : current && mode === "edit" ? (
          <TopicForm
            key={`edit-${current.id}`}
            action={updateTopicAction}
            topic={current}
            categories={categories}
            onSaved={onSaved}
            onCancel={() => onOpenChange(false)}
          />
        ) : current ? (
          <>
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">{current.category}</Badge>
                <Badge variant={current.isActive ? "secondary" : "outline"}>
                  {current.isActive ? "نشط" : "مخفي"}
                </Badge>
                <Badge variant="ghost">ترتيب {current.sortOrder}</Badge>
              </div>

              <div>
                <h2 className="text-xl leading-8 font-bold">{current.title}</h2>
                <p
                  className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground"
                  dir="ltr"
                >
                  <CalendarDays className="size-3.5" aria-hidden="true" />
                  {formatDate(current.updatedAt)}
                </p>
              </div>

              <blockquote className="rounded-2xl border border-outline-variant bg-secondary/40 p-4 font-[family-name:'Noto_Naskh_Arabic',serif] text-lg leading-10 text-on-surface">
                {current.body}
              </blockquote>

              <DetailBlock label="الشرح">{current.explanation}</DetailBlock>

              <Separator />

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-outline-variant bg-surface-container-low/60 p-3">
                  <p className="text-xs text-muted-foreground">التخريج</p>
                  <p className="mt-1 text-sm font-medium">{current.attribution}</p>
                </div>
                <div className="rounded-xl border border-outline-variant bg-surface-container-low/60 p-3">
                  <p className="text-xs text-muted-foreground">الدرجة</p>
                  <p className="mt-1 text-sm font-medium">{current.grade}</p>
                </div>
              </div>

              <DetailBlock label="المراجع">{current.reference}</DetailBlock>

              <div className="rounded-xl border border-outline-variant bg-surface-container-low/60 p-4">
                <p className="text-xs font-medium text-muted-foreground">المصدر</p>
                <p className="mt-1 text-sm font-medium">{current.sourceName}</p>
                <a
                  href={current.sourceUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                  dir="ltr"
                >
                  {current.sourceUrl}
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
              </div>

              <p className="text-[11px] text-muted-foreground" dir="ltr">
                {current.id}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-outline-variant bg-surface-container-low/60 px-5 py-4 sm:px-6">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() =>
                  onRequestDelete({ id: current.id, title: current.title })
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
                  تعديل الموضوع
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex min-h-40 items-center justify-center p-6 text-sm text-muted-foreground">
            <BookHeart className="me-2 size-4 text-primary" aria-hidden="true" />
            لا توجد بيانات لعرضها.
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
