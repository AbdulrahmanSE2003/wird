import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowRight, ShieldCheck } from "lucide-react"
import { LoginForm } from "@/components/admin/login-form"
import { getAdminSession, isAdminConfigured } from "@/lib/admin/auth"

export const metadata: Metadata = {
  title: "دخول لوحة التحكم",
  robots: { index: false, follow: false, nocache: true },
}

export const dynamic = "force-dynamic"

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const session = await getAdminSession()
  if (session) redirect("/admin")
  const { next } = await searchParams
  const configured = isAdminConfigured()
  const safeNext =
    typeof next === "string" && next.startsWith("/admin") && !next.startsWith("//")
      ? next
      : undefined

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-surface px-4 py-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,var(--primary-container),transparent_70%)] opacity-80"
      />
      <div className="relative w-full max-w-md">
        <div className="rounded-2xl border border-outline-variant bg-card p-6 shadow-[0_24px_60px_-30px_rgba(43,39,32,0.45)] sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <span className="relative size-12 shrink-0 overflow-hidden rounded-xl border border-outline-variant shadow-sm">
              <Image
                src="/images/logo.jpeg"
                alt="شعار وِرْد"
                fill
                sizes="48px"
                className="object-cover"
              />
            </span>
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                <ShieldCheck className="size-3.5" aria-hidden="true" />
                منطقة محمية
              </p>
              <h1 className="text-xl font-bold">لوحة تحكم وِرْد</h1>
            </div>
          </div>

          {!configured ? (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs leading-6 text-destructive"
            >
              إعدادات الدخول غير مكتملة. أضف <code dir="ltr">ADMIN_EMAIL</code> و
              <code dir="ltr">ADMIN_PASSWORD_HASH</code> و
              <code dir="ltr">ADMIN_SESSION_SECRET</code> إلى متغيرات البيئة،
              ثم أعد تشغيل التطبيق.
            </div>
          ) : null}

          <LoginForm next={safeNext} />

          <div className="mt-6 border-t border-outline-variant pt-4 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              العودة إلى الموقع
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
