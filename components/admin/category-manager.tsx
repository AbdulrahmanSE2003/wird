"use client"

import { useEffect, useRef, useState, useActionState } from "react"
import { useRouter } from "next/navigation"
import { FolderPlus, Pencil, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "@/lib/admin/actions"
import {
  INITIAL_ACTION_STATE,
  type ActionState,
} from "@/lib/admin/action-state"
import type { AdminCategory } from "@/lib/admin/types"
import { formatNumber } from "@/lib/format"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { SubmitButton } from "@/components/admin/submit-button"
import { ConfirmDialog } from "@/components/admin/confirm-dialog"
import { AlertToast } from "@/components/shared/alert-toast"

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="text-[11px] text-destructive">{message}</p>
}

function CategoryForm({
  mode,
  category,
  onDone,
  onCancel,
}: {
  mode: "create" | "edit"
  category?: AdminCategory
  onDone: (message: string) => void
  onCancel: () => void
}) {
  const action = mode === "create" ? createCategoryAction : updateCategoryAction
  const [state, formAction] = useActionState<ActionState, FormData>(
    action,
    INITIAL_ACTION_STATE
  )
  const errors = state.fieldErrors ?? {}
  const notified = useRef<string | null>(null)

  useEffect(() => {
    if (state.success && notified.current !== state.success) {
      notified.current = state.success
      onDone(state.success)
    }
  }, [state.success, onDone])

  return (
    <form action={formAction} className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
        <AlertToast message={state.error ?? ""} variant="error" />
        {mode === "edit" && category ? (
          <>
            <input type="hidden" name="id" value={category.id} />
            <div className="space-y-1.5">
              <Label>المعرّف</Label>
              <code
                className="block rounded-md border border-outline-variant bg-secondary px-3 py-2 text-xs"
                dir="ltr"
              >
                {category.id}
              </code>
            </div>
          </>
        ) : (
          <div className="space-y-2">
            <Label htmlFor="category-id">المعرّف (إنجليزي)</Label>
            <Input
              id="category-id"
              name="id"
              dir="ltr"
              placeholder="night"
              className="text-left"
              required
              aria-invalid={Boolean(errors.id)}
            />
            <FieldError message={errors.id} />
            <p className="text-[11px] leading-5 text-muted-foreground">
              حروف إنجليزية صغيرة وأرقام وشرطات (2–40 حرفًا)، ولا يمكن تغييره
              لاحقًا.
            </p>
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="category-label">الاسم الظاهر</Label>
          <Input
            id="category-label"
            name="label"
            defaultValue={category?.label ?? ""}
            placeholder="أجواء ليلية"
            required
            aria-invalid={Boolean(errors.label)}
          />
          <FieldError message={errors.label} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="category-order">الترتيب</Label>
          <Input
            id="category-order"
            name="sortOrder"
            type="number"
            dir="ltr"
            defaultValue={category?.sortOrder ?? 0}
            className="text-left"
            aria-invalid={Boolean(errors.sortOrder)}
          />
          <FieldError message={errors.sortOrder} />
        </div>
      </div>
      <div className="flex shrink-0 items-center justify-end gap-3 border-t border-outline-variant bg-surface-container-low/60 px-5 py-4 sm:px-6">
        <Button type="button" variant="outline" onClick={onCancel}>
          إلغاء
        </Button>
        <SubmitButton pendingLabel="جارٍ الحفظ...">
          {mode === "create" ? "إضافة التصنيف" : "حفظ التعديلات"}
        </SubmitButton>
      </div>
    </form>
  )
}

export function CategoryManager({ categories }: { categories: AdminCategory[] }) {
  const router = useRouter()
  const [dialog, setDialog] = useState<
    { mode: "create" } | { mode: "edit"; category: AdminCategory } | null
  >(null)
  const [deleteTarget, setDeleteTarget] = useState<AdminCategory | null>(null)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-muted-foreground">
          التصنيفات الحالية ({formatNumber(categories.length)})
        </h2>
        <Button onClick={() => setDialog({ mode: "create" })}>
          <Plus className="size-4" aria-hidden="true" />
          تصنيف جديد
        </Button>
      </div>

      {categories.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-outline-variant bg-card px-6 py-12 text-center">
          <FolderPlus className="size-6 text-primary" aria-hidden="true" />
          <p className="font-medium">لا توجد تصنيفات بعد</p>
          <p className="text-sm text-muted-foreground">
            أضف تصنيفًا لتظهر الأقسام داخل مكتبة الوسائط ومحرر الفيديو.
          </p>
          <Button onClick={() => setDialog({ mode: "create" })}>
            <Plus className="size-4" aria-hidden="true" />
            إضافة تصنيف
          </Button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-outline-variant bg-card">
          <Table>
            <TableHeader>
              <TableRow className="bg-surface-container-low/60 hover:bg-surface-container-low/60">
                <TableHead className="ps-4">المعرّف</TableHead>
                <TableHead>الاسم الظاهر</TableHead>
                <TableHead>الترتيب</TableHead>
                <TableHead>عدد الوسائط</TableHead>
                <TableHead className="pe-4 text-end">إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((category) => (
                <TableRow key={category.id}>
                  <TableCell className="ps-4">
                    <code
                      className="rounded bg-secondary px-2 py-1 text-[11px]"
                      dir="ltr"
                    >
                      {category.id}
                    </code>
                  </TableCell>
                  <TableCell className="font-medium">{category.label}</TableCell>
                  <TableCell className="text-xs text-muted-foreground tabular-nums">
                    {formatNumber(category.sortOrder)}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground tabular-nums">
                    {formatNumber(category.assetCount ?? 0)}{" "}
                    وسيط
                  </TableCell>
                  <TableCell className="pe-4">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        title="تعديل"
                        aria-label={`تعديل تصنيف ${category.label}`}
                        onClick={() =>
                          setDialog({ mode: "edit", category })
                        }
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                      </Button>
                      {category.assetCount ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled
                          title="لا يمكن حذف تصنيف يحتوي على وسائط"
                          aria-label={`لا يمكن حذف تصنيف ${category.label}`}
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          title="حذف"
                          aria-label={`حذف تصنيف ${category.label}`}
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => setDeleteTarget(category)}
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog
        open={Boolean(dialog)}
        onOpenChange={(open) => {
          if (!open) setDialog(null)
        }}
      >
        <DialogContent
          dir="rtl"
          className="flex max-h-[90dvh] w-[calc(100%-1.5rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-md"
        >
          <DialogHeader className="shrink-0 gap-1.5 border-b border-outline-variant bg-primary-container/45 px-5 py-5 pe-14 sm:px-6">
            <DialogTitle className="text-lg font-bold">
              {dialog?.mode === "edit" ? "تعديل التصنيف" : "إضافة تصنيف جديد"}
            </DialogTitle>
            <DialogDescription className="text-xs leading-6">
              {dialog?.mode === "edit"
                ? "عدّل الاسم الظاهر أو ترتيب الظهور."
                : "أضف قسمًا جديدًا لتنظيم مكتبة الخلفيات."}
            </DialogDescription>
          </DialogHeader>
          {dialog ? (
            <CategoryForm
              key={
                dialog.mode === "edit" ? `edit-${dialog.category.id}` : "create"
              }
              mode={dialog.mode}
              category={dialog.mode === "edit" ? dialog.category : undefined}
              onDone={(message) => {
                toast.success(message)
                setDialog(null)
                router.refresh()
              }}
              onCancel={() => setDialog(null)}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        title="حذف التصنيف نهائيًا؟"
        description={
          deleteTarget
            ? `سيتم حذف تصنيف «${deleteTarget.label}» نهائيًا، ولا يمكن التراجع عن ذلك.`
            : ""
        }
        onConfirm={async () => {
          if (!deleteTarget) return
          const result = await deleteCategoryAction(deleteTarget.id)
          if (result.error) {
            toast.error(result.error)
            return
          }
          toast.success(result.success ?? "تم حذف التصنيف.")
          setDeleteTarget(null)
          router.refresh()
        }}
      />
    </div>
  )
}
