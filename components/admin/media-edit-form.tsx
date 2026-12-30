"use client"

import { useEffect, useRef, useActionState } from "react"
import { updateMediaAssetAction } from "@/lib/admin/actions"
import { INITIAL_ACTION_STATE } from "@/lib/admin/action-state"
import { AlertToast } from "@/components/shared/alert-toast"
import type { AdminCategory, AdminMediaAsset } from "@/lib/admin/types"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { SubmitButton } from "@/components/admin/submit-button"

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="text-xs text-destructive">{message}</p>
}

export function MediaEditForm({
  asset,
  categories,
  onCancel,
  onSaved,
}: {
  asset: AdminMediaAsset
  categories: AdminCategory[]
  onCancel?: () => void
  onSaved?: (message: string) => void
}) {
  const [state, action] = useActionState(
    updateMediaAssetAction,
    INITIAL_ACTION_STATE
  )
  const errors = state.fieldErrors ?? {}
  const notified = useRef<string | null>(null)

  useEffect(() => {
    if (state.success && notified.current !== state.success) {
      notified.current = state.success
      onSaved?.(state.success)
    }
  }, [state.success, onSaved])

  return (
    <form action={action} className="flex min-h-0 flex-1 flex-col">
      <input type="hidden" name="id" value={asset.id} />
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
        <AlertToast message={state.error ?? ""} variant="error" />

        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="edit-label">اسم الوسيط</Label>
            <Input
              id="edit-label"
              name="label"
              defaultValue={asset.label}
              maxLength={120}
              required
              aria-invalid={Boolean(errors.label)}
            />
            <FieldError message={errors.label} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-category">التصنيف</Label>
            <Select name="category" defaultValue={asset.category} required>
              <SelectTrigger id="edit-category" className="w-full">
                <SelectValue placeholder="اختر التصنيف" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <FieldError message={errors.category} />
          </div>
        </div>

        {asset.sourceKind === "url" ? (
          <div className="space-y-2">
            <Label htmlFor="edit-url">الرابط المباشر</Label>
            <Input
              id="edit-url"
              name="url"
              type="url"
              dir="ltr"
              defaultValue={asset.src}
              className="text-left"
              required
              aria-invalid={Boolean(errors.url)}
            />
            <FieldError message={errors.url} />
          </div>
        ) : null}

        {asset.type === "video" ? (
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="edit-duration">المدة (ثانية)</Label>
              <Input
                id="edit-duration"
                name="duration"
                type="number"
                min={1}
                max={600}
                step="0.01"
                dir="ltr"
                defaultValue={asset.duration ?? ""}
                className="text-left"
                aria-invalid={Boolean(errors.duration)}
              />
              <FieldError message={errors.duration} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-order">الترتيب</Label>
              <Input
                id="edit-order"
                name="sortOrder"
                type="number"
                dir="ltr"
                defaultValue={asset.sortOrder}
                className="text-left"
                aria-invalid={Boolean(errors.sortOrder)}
              />
              <FieldError message={errors.sortOrder} />
            </div>
          </div>
        ) : (
          <div className="space-y-2 md:max-w-xs">
            <Label htmlFor="edit-order">الترتيب</Label>
            <Input
              id="edit-order"
              name="sortOrder"
              type="number"
              dir="ltr"
              defaultValue={asset.sortOrder}
              className="text-left"
              aria-invalid={Boolean(errors.sortOrder)}
            />
            <FieldError message={errors.sortOrder} />
          </div>
        )}

        <label
          htmlFor="edit-active"
          className="flex cursor-pointer items-start gap-3 rounded-xl border border-outline-variant bg-secondary/40 p-4 text-sm"
        >
          <Checkbox
            id="edit-active"
            name="isActive"
            defaultChecked={asset.isActive}
            className="mt-1"
          />
          <span>
            <span className="block font-medium">إتاحته في مكتبة الخلفيات</span>
            <span className="mt-0.5 block text-xs text-muted-foreground">
              عند الإيقاف يختفي من المحرر مع بقاء الملف محفوظًا.
            </span>
          </span>
        </label>
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-outline-variant bg-surface-container-low/60 px-5 py-4 sm:px-6">
        {onCancel ? (
          <Button type="button" variant="outline" onClick={onCancel}>
            إلغاء
          </Button>
        ) : null}
        <SubmitButton pendingLabel="جارٍ الحفظ...">
          حفظ التعديلات
        </SubmitButton>
      </div>
    </form>
  )
}
