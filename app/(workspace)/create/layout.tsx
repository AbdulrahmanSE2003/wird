import { Suspense, type ReactNode } from "react"
import { CreationNavigation, CreationSteps } from "@/components/creation/workspace-navigation"
import ProgressRestore from "@/featuers/render/setup/ProgressRestore"

export default function CreationLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-12 pt-8 sm:px-8 sm:pt-12">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div><p className="mb-2 text-xs font-semibold text-primary">مساحة الإنشاء</p><h1 className="text-2xl font-semibold text-on-surface sm:text-3xl">أنشئ مقطعك القرآني</h1><p className="mt-2 text-sm text-muted-foreground">خطوات بسيطة لتجهيز تلاوتك ومظهر المقطع.</p></div>
        <span className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">مشروع جديد</span>
      </header>
      <Suspense><ProgressRestore /><CreationSteps /></Suspense>
      <div className="mt-8">{children}</div>
      <Suspense><CreationNavigation /></Suspense>
    </div>
  )
}
