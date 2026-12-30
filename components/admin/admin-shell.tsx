"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import type { ReactNode } from "react"
import {
  BookHeart,
  ExternalLink,
  Film,
  LayoutDashboard,
  LogOut,
  Settings,
} from "lucide-react"
import { logoutAction } from "@/lib/admin/auth-actions"
import { LogoMark } from "@/components/layout/logo-mark"
import { Button } from "@/components/ui/button"

const navItems: Array<{
  href: string
  label: string
  icon: typeof LayoutDashboard
  exact?: boolean
}> = [
  { href: "/admin", label: "نظرة عامة", icon: LayoutDashboard, exact: true },
  { href: "/admin/topics", label: "زاد الانتظار", icon: BookHeart },
  { href: "/admin/media", label: "مكتبة الوسائط", icon: Film },
  { href: "/admin/settings", label: "إعدادات الموقع", icon: Settings },
]

export function AdminShell({
  email,
  children,
}: {
  email: string
  children: ReactNode
}) {
  const pathname = usePathname()
  return (
    <div className="min-h-dvh bg-surface text-on-surface lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="border-b border-outline-variant bg-surface-container-lowest lg:sticky lg:top-0 lg:h-dvh lg:border-b-0 lg:border-l">
        <div className="flex h-full flex-col gap-6 p-4 sm:p-5">
          <LogoMark href="/admin" className="size-10">
            <span>
              <span className="block text-lg leading-6 font-bold">لوحة وِرْد</span>
              <span className="block text-[11px] text-muted-foreground">
                إدارة المحتوى والوسائط
              </span>
            </span>
          </LogoMark>

          <nav
            aria-label="تنقل لوحة التحكم"
            className="flex gap-1 overflow-x-auto lg:flex-col"
          >
            {navItems.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`)
              const Icon = item.icon
              return (
                <Button
                  key={item.href}
                  asChild
                  size="lg"
                  variant={active ? "default" : "ghost"}
                  className={
                    active
                      ? "h-auto shrink-0 justify-start gap-2.5 rounded-lg px-3 py-2.5 shadow-sm"
                      : "h-auto shrink-0 justify-start gap-2.5 rounded-lg px-3 py-2.5 text-on-surface-variant hover:text-on-surface"
                  }
                >
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {item.label}
                  </Link>
                </Button>
              )
            })}
          </nav>

          <div className="mt-auto hidden space-y-3 lg:block">
            <div className="rounded-xl border border-outline-variant bg-card p-3">
              <p className="text-[11px] text-muted-foreground">مسجّل الدخول</p>
              <p className="mt-1 truncate text-xs font-medium" dir="ltr">
                {email}
              </p>
            </div>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="w-full gap-2 rounded-lg border-outline-variant text-xs text-on-surface-variant"
            >
              <Link href="/" target="_blank">
                <ExternalLink className="size-3.5" aria-hidden="true" />
                فتح الموقع
              </Link>
            </Button>
            <form action={logoutAction}>
              <Button
                type="submit"
                variant="outline"
                size="sm"
                className="w-full gap-2 rounded-lg border-destructive/30 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <LogOut className="size-3.5" aria-hidden="true" />
                تسجيل الخروج
              </Button>
            </form>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="flex items-center justify-between gap-3 border-b border-outline-variant bg-surface-container-lowest px-4 py-3 lg:hidden">
          <span className="truncate text-xs text-muted-foreground" dir="ltr">
            {email}
          </span>
          <div className="flex items-center gap-2">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="gap-1.5 rounded-lg border-outline-variant text-xs"
            >
              <Link href="/" target="_blank">
                <ExternalLink className="size-3.5" aria-hidden="true" />
                الموقع
              </Link>
            </Button>
            <form action={logoutAction}>
              <Button
                type="submit"
                variant="outline"
                size="sm"
                className="gap-1.5 rounded-lg border-destructive/30 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <LogOut className="size-3.5" aria-hidden="true" />
                خروج
              </Button>
            </form>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
