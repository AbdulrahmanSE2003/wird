import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, Home, SearchX } from "lucide-react"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "الصفحة غير موجودة",
  robots: { index: false, follow: false },
}

export default function NotFound() {
  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_50%_at_50%_0%,var(--primary-container),transparent_70%)] opacity-80"
      />
      <div className="relative w-full max-w-xl rounded-3xl border border-outline-variant bg-card p-8 text-center shadow-[0_30px_70px_-40px_rgba(43,39,32,0.5)] sm:p-10">
        <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl border border-outline-variant bg-surface-container-lowest shadow-sm">
          <Image
            src="/images/logo.jpeg"
            alt="شعار وِرْد"
            width={48}
            height={48}
            className="size-12 rounded-xl object-cover"
          />
        </div>
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
          <SearchX className="size-3.5" aria-hidden="true" />
          خطأ ٤٠٤
        </p>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
          لم نجد هذه الصفحة
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted-foreground">
          قد يكون الرابط قديمًا أو تم نقل الصفحة. يمكنك العودة إلى الرئيسية أو
          البدء مباشرة في إنشاء مقطع تلاوة جديد.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button
            asChild
            variant="outline"
            size="xl"
            className="h-auto gap-2 rounded-xl border-outline-variant bg-card px-5 py-3"
          >
            <Link href="/">
              <Home className="size-4" aria-hidden="true" />
              الصفحة الرئيسية
            </Link>
          </Button>
          <Button
            asChild
            size="xl"
            className="h-auto gap-2 rounded-xl px-5 py-3"
          >
            <Link href="/create/recitation">
              ابدأ إنشاء فيديو
              <ArrowLeft className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </main>
  )
}
