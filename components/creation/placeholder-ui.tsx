import { Button } from "@/components/ui/button"
import { AlertToast } from "@/components/shared/alert-toast"
import type { ReactNode } from "react"
import { ImageIcon, Play } from "lucide-react"
import MockupPreview from "@/components/layout/MockupPreview"

export function StepIntroduction({
  number,
  title,
  description,
}: {
  number: string
  title: string
  description: string
}) {
  return (
    <div className="mb-6">
      <p className="text-xs font-semibold text-primary">الخطوة {number}</p>
      <h2 className="mt-1 text-xl font-semibold">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        {description}
      </p>
    </div>
  )
}
export function PlaceholderCard({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <section className="space-y-4 rounded-xl border border-border bg-card p-5">
      <div>
        <h3 className="text-sm font-semibold">{title}</h3>
        {description && (
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {children}
    </section>
  )
}
export function PlaceholderOptions({
  values,
  selected = 0,
}: {
  values: string[]
  selected?: number
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {values.map((value, i) => (
        <Button
          variant="outline"
          key={value}
          type="button"
          disabled
          className={
            i === selected
              ? "rounded-md border border-primary bg-primary-container px-4 py-2 text-sm text-on-primary-container"
              : "rounded-md border border-border px-4 py-2 text-sm text-muted-foreground"
          }
        >
          {value}
        </Button>
      ))}
    </div>
  )
}
export function PreviewPlaceholder({ final = false }: { final?: boolean }) {
  return (
    <aside className="flex flex-col items-center justify-center gap-4 rounded-xl border border-border bg-secondary/50 p-6">
      <div className="flex w-full items-center justify-between text-sm font-medium">
        <span>{final ? "المعاينة النهائية" : "معاينة المقطع"}</span>
        <span className="text-xs text-muted-foreground">توضيحية</span>
      </div>
      <MockupPreview />
      <p className="text-center text-xs leading-5 text-muted-foreground">
        تظهر المعاينة الفعلية عند إضافة أدوات التحرير.
      </p>
    </aside>
  )
}
export function AssetPlaceholder() {
  return (
    <div className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-secondary/50 p-4 text-center text-muted-foreground">
      <ImageIcon className="size-5" />
      <span className="text-sm">ستظهر الخلفيات المتاحة هنا</span>
      <span className="text-xs">اختيار الخلفية قيد التجهيز</span>
    </div>
  )
}
export function FinalPlaceholder() {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-dashed border-border bg-secondary/50 p-4 text-muted-foreground">
      <Play className="size-4" />
      <span className="text-sm">سيظهر تقدم التصدير هنا</span>
    </div>
  )
}
export function CreationDataError() {
  const message =
    "تعذر تحميل نص الآيات أو التوقيتات. تحقق من الاتصال وأعد تحميل الصفحة."
  return (
    <>
      <AlertToast message={message} variant="error" />
      <div className="rounded-xl border border-destructive/30 bg-card p-5 text-sm">
        <p>{message}</p>
      </div>
    </>
  )
}
