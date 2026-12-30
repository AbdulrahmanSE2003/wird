"use client"

import { useEffect, useRef, useActionState } from "react"
import {
  INITIAL_ACTION_STATE,
  type ActionState,
} from "@/lib/admin/action-state"
import { AlertToast } from "@/components/shared/alert-toast"
import type { AdminTopic } from "@/lib/admin/types"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { SubmitButton } from "@/components/admin/submit-button"

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="text-xs text-destructive">{message}</p>
}

function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string
  htmlFor: string
  hint?: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint ? (
        <p className="text-[11px] leading-5 text-muted-foreground">{hint}</p>
      ) : null}
      <FieldError message={error} />
    </div>
  )
}

export function TopicForm({
  action,
  topic,
  categories,
  onSaved,
  onCancel,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>
  topic?: AdminTopic
  categories: string[]
  onSaved?: (message: string) => void
  onCancel?: () => void
}) {
  const [state, formAction] = useActionState(action, INITIAL_ACTION_STATE)
  const errors = state.fieldErrors ?? {}
  const notified = useRef<string | null>(null)

  useEffect(() => {
    if (state.success && notified.current !== state.success) {
      notified.current = state.success
      onSaved?.(state.success)
    }
  }, [state.success, onSaved])

  return (
    <form action={formAction} className="flex min-h-0 flex-1 flex-col">
      {topic ? <input type="hidden" name="id" value={topic.id} /> : null}
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
        <AlertToast message={state.error ?? ""} variant="error" />

        <div className="grid gap-5 md:grid-cols-2">
          <Field label="التصنيف" htmlFor="topic-category" error={errors.category}>
            <Input
              id="topic-category"
              name="category"
              list="topic-category-list"
              defaultValue={topic?.category ?? ""}
              maxLength={80}
              required
              aria-invalid={Boolean(errors.category)}
            />
            <datalist id="topic-category-list">
              {categories.map((category) => (
                <option key={category} value={category} />
              ))}
            </datalist>
          </Field>
          <Field
            label="ترتيب العرض"
            htmlFor="topic-order"
            error={errors.sortOrder}
            hint="الأقل يظهر أولًا في القوائم."
          >
            <Input
              id="topic-order"
              name="sortOrder"
              type="number"
              dir="ltr"
              defaultValue={topic?.sortOrder ?? 0}
              className="text-left"
              aria-invalid={Boolean(errors.sortOrder)}
            />
          </Field>
        </div>

        <Field label="عنوان الموضوع" htmlFor="topic-title" error={errors.title}>
          <Input
            id="topic-title"
            name="title"
            defaultValue={topic?.title ?? ""}
            maxLength={300}
            required
            aria-invalid={Boolean(errors.title)}
          />
        </Field>

        <Field
          label="نص الحديث"
          htmlFor="topic-body"
          error={errors.body}
          hint="يظهر بخط النسخ داخل نافذة القراءة."
        >
          <Textarea
            id="topic-body"
            name="body"
            rows={4}
            defaultValue={topic?.body ?? ""}
            maxLength={4000}
            required
            className="font-[family-name:'Noto_Naskh_Arabic',serif] text-base leading-9"
            aria-invalid={Boolean(errors.body)}
          />
        </Field>

        <Field label="الشرح" htmlFor="topic-explanation" error={errors.explanation}>
          <Textarea
            id="topic-explanation"
            name="explanation"
            rows={8}
            defaultValue={topic?.explanation ?? ""}
            maxLength={15000}
            required
            aria-invalid={Boolean(errors.explanation)}
          />
        </Field>

        <div className="grid gap-5 md:grid-cols-2">
          <Field
            label="التخريج"
            htmlFor="topic-attribution"
            error={errors.attribution}
          >
            <Input
              id="topic-attribution"
              name="attribution"
              defaultValue={topic?.attribution ?? ""}
              maxLength={120}
              placeholder="متفق عليه"
              required
              aria-invalid={Boolean(errors.attribution)}
            />
          </Field>
          <Field label="الدرجة" htmlFor="topic-grade" error={errors.grade}>
            <Input
              id="topic-grade"
              name="grade"
              defaultValue={topic?.grade ?? ""}
              maxLength={80}
              placeholder="صحيح"
              required
              aria-invalid={Boolean(errors.grade)}
            />
          </Field>
        </div>

        <Field label="المراجع" htmlFor="topic-reference" error={errors.reference}>
          <Textarea
            id="topic-reference"
            name="reference"
            rows={4}
            defaultValue={topic?.reference ?? ""}
            maxLength={4000}
            required
            aria-invalid={Boolean(errors.reference)}
          />
        </Field>

        <div className="grid gap-5 md:grid-cols-2">
          <Field
            label="اسم المصدر"
            htmlFor="topic-source-name"
            error={errors.sourceName}
          >
            <Input
              id="topic-source-name"
              name="sourceName"
              defaultValue={topic?.sourceName ?? ""}
              maxLength={160}
              placeholder="موسوعة الأحاديث النبوية"
              required
              aria-invalid={Boolean(errors.sourceName)}
            />
          </Field>
          <Field
            label="رابط المصدر"
            htmlFor="topic-source-url"
            error={errors.sourceUrl}
          >
            <Input
              id="topic-source-url"
              name="sourceUrl"
              type="url"
              dir="ltr"
              defaultValue={topic?.sourceUrl ?? ""}
              maxLength={1000}
              placeholder="https://hadeethenc.com/..."
              required
              className="text-left"
              aria-invalid={Boolean(errors.sourceUrl)}
            />
          </Field>
        </div>

        <label
          htmlFor="topic-active"
          className="flex cursor-pointer items-start gap-3 rounded-xl border border-outline-variant bg-secondary/40 p-4 text-sm"
        >
          <Checkbox
            id="topic-active"
            name="isActive"
            defaultChecked={topic?.isActive ?? true}
            className="mt-1"
          />
          <span>
            <span className="block font-medium">نشط ويظهر للمستخدمين</span>
            <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
              أوقف هذا الخيار لإخفاء الموضوع مؤقتًا من «زاد الانتظار» دون حذفه.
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
          {topic ? "حفظ التعديلات" : "إضافة الموضوع"}
        </SubmitButton>
      </div>
    </form>
  )
}
