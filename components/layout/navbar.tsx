"use client"
import Link from "next/link"
import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { ArrowLeft, Menu, X } from "lucide-react"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { LogoMark } from "@/components/layout/logo-mark"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const links = [
  { href: "/", label: "الرئيسية" },
  { href: "/guide", label: "دليل الاستخدام" },
  { href: "/about", label: "عن المنصة" },
  { href: "/contact", label: "تواصل معنا" },
]

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/"
  if (href.startsWith("/#")) return false
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function Navbar() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open])

  return (
    <header className="sticky top-0 z-50 border-b border-outline-variant/70 bg-surface/85 backdrop-blur-xl supports-[backdrop-filter]:bg-surface/75">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:right-2 focus:z-[60] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        تجاوز إلى المحتوى الرئيسي
      </a>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <LogoMark className="size-9">
          <span className="flex flex-col leading-none">
            <span className="text-[22px] font-bold text-primary">وِرْد</span>
            <span className="mt-1 hidden text-[10px] font-medium tracking-wide text-muted-foreground sm:block">
              مقاطع تلاوة بهدوء وإتقان
            </span>
          </span>
        </LogoMark>

        <nav
          aria-label="التنقل الرئيسي"
          className="hidden items-center gap-2 lg:flex"
        >
          {links.map((link) => {
            const active = isActivePath(pathname, link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-200 ease-out focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none",
                  active
                    ? "bg-primary-container/70 text-on-primary-container"
                    : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild size="lg">
            <Link href="/create/recitation">
              ابدأ إنشاء فيديو
              <ArrowLeft className="size-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
            className="rounded-lg border-outline-variant bg-card lg:hidden"
          >
            {open ? (
              <X className="size-4" aria-hidden="true" />
            ) : (
              <Menu className="size-4" aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>

      {open ? (
        <div
          id="mobile-menu"
          className="border-t border-outline-variant bg-surface-container-lowest shadow-[0_24px_50px_-30px_rgba(43,39,32,0.5)] lg:hidden"
        >
          <nav
            aria-label="تنقل الجوال"
            className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-4 sm:px-6"
          >
            {links.map((link) => {
              const active = isActivePath(pathname, link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary-container/70 text-on-primary-container"
                      : "text-on-surface-variant hover:bg-secondary hover:text-on-surface"
                  )}
                >
                  {link.label}
                </Link>
              )
            })}
            <Button asChild size="lg">
              <Link href="/create/recitation" onClick={() => setOpen(false)}>
                ابدأ إنشاء فيديو
                <ArrowLeft className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </nav>
        </div>
      ) : null}
    </header>
  )
}
