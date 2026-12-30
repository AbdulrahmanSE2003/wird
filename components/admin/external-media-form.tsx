"use client"

import { useEffect, useRef, useActionState } from "react"
import {
  createExternalMediaAction
} from "@/lib/admin/actions"
import { AlertToast } from "@/components/shared/alert-toast"
import { INITIAL_ACTION_STATE,
} from "@/lib/admin/action-state"
import type { AdminCategory } from "@/lib/admin/types"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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

export function ExternalMediaForm({
  categories,
  onSuccess,
}: {
  categories: AdminCategory[]
  onSuccess?: (message: string) => void
}) {
  const [state, action] = useActionState(
    createExternalMediaAction,
    INITIAL_ACTION_STATE
  )
  const errors = state.fieldErrors ?? {}
  const notified = useRef<string | null>(null)
  useEffect(() => {
    if (state.success && notified.current !== state.success) {
      notified.current = state.success
      onSuccess?.(state.success)
    }
  }, [state.success, onSuccess])
  return (
    <form action={action} className="space-y-5">
      <AlertToast message={state.error ?? ""} variant="error" />

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="external-label">اسم الوسيط</Label>
          <Input
            id="external-label"
            name="label"
            maxLength={120}
            required
            placeholder="مثال: أمواج هادئة"
          />
          <FieldError message={errors.label} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="external-category">التصنيف</Label>
          <Select
            name="category"
            required
            defaultValue={categories[0]?.id ?? ""}
          >
            <SelectTrigger id="external-category" className="w-full">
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

      <div className="space-y-2">
        <Label htmlFor="external-url">الرابط المباشر للملف</Label>
        <Input
          id="external-url"
          name="url"
          type="url"
          dir="ltr"
          required
          placeholder="https://cdn.example.com/video.mp4"
          className="text-left"
        />
        <p className="text-[11px] text-muted-foreground">
          استخدم رابطًا مباشرًا ينتهي بامتداد الصورة أو الفيديو ومستضافًا على HTTPS.
        </p>
        <FieldError message={errors.url} />
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="external-type">النوع</Label>
          <Select name="type" defaultValue="video">
            <SelectTrigger id="external-type" className="w-full">
              <SelectValue placeholder="اختر النوع" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="image">صورة</SelectItem>
                <SelectItem value="video">فيديو</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
          <FieldError message={errors.type} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="external-duration">المدة (ثانية)</Label>
          <Input
            id="external-duration"
            name="duration"
            type="number"
            min={1}
            max={600}
            step="0.01"
            dir="ltr"
            placeholder="12.5"
            className="text-left"
          />
          <FieldError message={errors.duration} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="external-order">الترتيب</Label>
          <Input
            id="external-order"
            name="sortOrder"
            type="number"
            dir="ltr"
            defaultValue={0}
            className="text-left"
          />
          <FieldError message={errors.sortOrder} />
        </div>
      </div>

      <label
        htmlFor="external-active"
        className="flex cursor-pointer items-start gap-3 rounded-xl border border-outline-variant bg-secondary/40 p-4 text-sm"
      >
        <Checkbox
          id="external-active"
          name="isActive"
          defaultChecked
          className="mt-1"
        />
        <span>
          <span className="block font-medium">إتاحته في مكتبة الخلفيات</span>
          <span className="mt-0.5 block text-xs text-muted-foreground">
            يظهر للمستخدمين في محرر الفيديو مباشرة بعد الحفظ.
          </span>
        </span>
      </label>

      <SubmitButton size="lg" pendingLabel="جارٍ الإضافة...">
        إضافة الرابط للمكتبة
      </SubmitButton>
    </form>
  )
}
