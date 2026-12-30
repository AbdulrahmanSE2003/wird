import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Suspense, type ReactNode } from "react"
import {
  CreationNavigation,
  CreationSteps,
} from "@/components/creation/workspace-navigation"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import PresetDialog from "@/components/creation/preset-dialog"
import ProgressRestore from "@/featuers/render/setup/ProgressRestore"
import { MediaCatalogProvider } from "@/components/media/media-catalog-provider"
import { getPublicMediaCatalog } from "@/lib/media/queries"

export default async function CreationLayout({
  children,
}: {
  children: ReactNode
}) {
  const catalog = await getPublicMediaCatalog()
  return (
    <MediaCatalogProvider catalog={catalog}>
      <div className="mx-auto w-full max-w-6xl px-4 pt-6 pb-10 sm:px-8 sm:pt-12">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
          >
            <ArrowRight className="size-4" />
            الرئيسية
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/guide"
              className="text-sm text-muted-foreground hover:text-primary"
            >
              دليل الاستخدام
            </Link>
            <PresetDialog />
            <ThemeToggle />
          </div>
        </div>
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold text-primary">
              مساحة الإنشاء
            </p>
            <h1 className="text-2xl font-semibold text-on-surface sm:text-3xl">
              أنشئ مقطعك القرآني
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              خطوات بسيطة لتجهيز تلاوتك ومظهر المقطع.
            </p>
          </div>
          <span className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
            مشروع جديد
          </span>
        </header>
        <Suspense>
          <ProgressRestore />
          <CreationSteps />
        </Suspense>
        <div className="mt-8">{children}</div>
        <Suspense>
          <CreationNavigation />
        </Suspense>
      </div>
    </MediaCatalogProvider>
  )
}
