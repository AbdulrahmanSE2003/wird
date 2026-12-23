import MenuSkeleton from "@/components/shared/MenuSkeleton"

export default function SetupLoading() {
  return (
    <div role="status" aria-live="polite" className="space-y-4 h-fit min-h-96 rounded-lg border bg-popover p-5">
      <p className="text-sm text-muted-foreground">جارٍ تحميل بيانات التلاوة...</p>
      <MenuSkeleton label="القارئ" />
      <MenuSkeleton label="السورة" />
      <div className="grid grid-cols-2 gap-5">
        <MenuSkeleton label="من الآية" />
        <MenuSkeleton label="إلى الآية" />
      </div>
      <div className="rounded-md border bg-secondary p-4">
        <p className="text-sm font-medium">معاينة التلاوة</p>
        <p className="text-xs text-muted-foreground">جارٍ تحميل بيانات التلاوة...</p>
      </div>
    </div>
  )
}
