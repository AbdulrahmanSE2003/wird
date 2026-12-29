"use client"
import Link from "next/link"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { LogoMark } from "@/components/layout/logo-mark"
import { usePathname } from "next/navigation"
import { cn } from "cn"

const links = [
  { href: "/", label: "الصفحة الرئيسية" },
  { href: "/about", label: "عن المنصة" },
  { href: "/guide", label: "دليل الاستخدام" },
  { href: "/terms", label: "الشروط والأحكام" },
  { href: "/privacy", label: "الخصوصية" },
]

export function Navbar() {
  const pathname = usePathname()
  return (
    <header className="border-b border-outline-variant bg-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
        <div className={`flex items-center gap-1.5`}>
          <LogoMark className="size-9" />
          <span className={`text-xl font-semibold text-primary`}>وِرْد</span>
        </div>
        <nav
          aria-label="التنقل الرئيسي"
          className="flex items-center gap-4 sm:gap-6"
        >
          {links.map((l, i) => {
            const isActive = pathname === l.href
            return (
              <Link
                key={i}
                href={l.href}
                className={cn(
                  "hidden rounded-sm text-[14px] leading-5 font-medium text-on-surface-variant transition-colors duration-200 ease-out hover:text-on-surface focus:outline-0 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none motion-reduce:transition-none sm:inline-flex",
                  isActive ? "text-on-surface" : ""
                )}
              >
                {l.label}
              </Link>
            )
          })}
          <ThemeToggle />
          <Link
            href="/create/recitation"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-5 py-2.5 text-[14px] leading-5 font-semibold text-primary-foreground transition-opacity duration-200 ease-out hover:opacity-95 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none motion-reduce:transition-none"
          >
            ابدأ إنشاء فيديو
          </Link>
        </nav>
      </div>
    </header>
  )
}
