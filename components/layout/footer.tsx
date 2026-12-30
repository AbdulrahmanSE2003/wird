import Link from "next/link"
import { Mail, MessageCircle, Phone } from "lucide-react"
import { LogoMark } from "@/components/layout/logo-mark"
import { SocialLinks } from "@/components/layout/social-links"
import { formatNumber } from "@/lib/format"
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  type SiteSettings,
  whatsappHref,
} from "@/lib/site"

const platformLinks = [
  { href: "/create/recitation", label: "إنشاء مقطع جديد" },
  { href: "/guide", label: "دليل الاستخدام" },
  { href: "/#faq", label: "الأسئلة الشائعة" },
]

const companyLinks = [
  { href: "/about", label: "عن المنصة" },
  { href: "/contact", label: "تواصل معنا" },
  { href: "/privacy", label: "سياسة الخصوصية" },
  { href: "/terms", label: "شروط الاستخدام" },
]

export function Footer({ settings }: { settings: SiteSettings }) {
  const year = formatNumber(new Date().getFullYear())
  const whatsapp = whatsappHref(settings.whatsapp)
  return (
    <footer className="relative mt-auto overflow-hidden border-t border-outline-variant bg-surface-container-low">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-primary/40 to-transparent"
      />
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.35fr_0.8fr_0.8fr_1fr]">
          <div className="space-y-4">
            <LogoMark className="size-10">
              <span className="text-2xl font-bold text-primary">وِرْد</span>
            </LogoMark>
            <p className="max-w-sm text-sm leading-7 text-on-surface-variant">
              {SITE_DESCRIPTION}
            </p>
            <SocialLinks socials={settings.socials} className="pt-1" />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-on-surface">المنصة</h2>
            <ul className="mt-4 space-y-2.5">
              {platformLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-on-surface-variant transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-on-surface">
              روابط مهمة
            </h2>
            <ul className="mt-4 space-y-2.5">
              {companyLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-on-surface-variant transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-on-surface">
              تواصل معنا
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-on-surface-variant">
              {settings.contactEmail ? (
                <li>
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="inline-flex items-center gap-2 transition-colors hover:text-primary"
                    dir="rtl"
                  >
                    <Mail className="size-4 shrink-0" aria-hidden="true" />
                    <bdi dir="ltr">{settings.contactEmail}</bdi>
                  </a>
                </li>
              ) : null}
              {settings.contactPhone ? (
                <li>
                  <a
                    href={`tel:${settings.contactPhone.replace(/\s+/g, "")}`}
                    className="inline-flex items-center gap-2 transition-colors hover:text-primary"
                    dir="rtl"
                  >
                    <Phone className="size-4 shrink-0" aria-hidden="true" />
                    <bdi dir="ltr">{settings.contactPhone}</bdi>
                  </a>
                </li>
              ) : null}
              {whatsapp ? (
                <li>
                  <a
                    href={whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 transition-colors hover:text-primary"
                    dir="rtl"
                  >
                    <MessageCircle
                      className="size-4 shrink-0"
                      aria-hidden="true"
                    />
                    محادثة واتساب
                  </a>
                </li>
              ) : null}
            </ul>
            <p className="mt-5 rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-[11px] leading-5 text-muted-foreground">
              نرحب بملاحظاتكم واقتراحاتكم لتحسين تجربة {SITE_NAME}.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-outline-variant pt-6 text-xs leading-6 text-muted-foreground lg:flex-row lg:items-center lg:justify-between">
          <p>
            © {year} {SITE_NAME}. جميع الحقوق محفوظة. أداة مستقلة لإنشاء مقاطع
            القرآن الكريم.
          </p>
          <p>
            بيانات القرآن الكريم والتلاوات والتفسير عبر{" "}
            <a
              href="https://quran.foundation"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Quran Foundation
            </a>
            ، ونص المصحف يُعرض دون تعديل.
          </p>
        </div>
      </div>
    </footer>
  )
}
