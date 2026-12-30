import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowUpLeft,
  LifeBuoy,
  Mail,
  MessageCircle,
  Phone,
  Send,
  Share2,
} from "lucide-react"
import { PageHero } from "@/components/site/page-hero"
import { Button } from "@/components/ui/button"
import { pageMetadata } from "@/lib/seo"
import { getPublicSiteSettings } from "@/lib/settings/queries"
import {
  SOCIAL_KEYS,
  SOCIAL_LABELS,
  whatsappHref,
} from "@/lib/site"

export const metadata: Metadata = pageMetadata({
  title: "تواصل معنا",
  description:
    "تواصل مع فريق وِرْد عبر البريد الإلكتروني أو الهاتف أو واتساب أو حسابات التواصل الاجتماعي للاقتراحات والاستفسارات والدعم.",
  path: "/contact",
})

function hostLabel(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

export default async function ContactPage() {
  const settings = await getPublicSiteSettings()
  const whatsapp = whatsappHref(settings.whatsapp)
  const socials = SOCIAL_KEYS.filter((key) => settings.socials[key])
  const mailto = settings.contactEmail
    ? `mailto:${settings.contactEmail}`
    : ""
  const feedbackMailto = settings.contactEmail
    ? `mailto:${settings.contactEmail}?subject=${encodeURIComponent(
        "ملاحظات واقتراحات على منصة وِرْد"
      )}`
    : ""

  const channels = [
    ...(settings.contactEmail
      ? [
          {
            icon: Mail,
            title: "البريد الإلكتروني",
            value: settings.contactEmail,
            hint: "للاستفسارات العامة والاقتراحات والبلاغات.",
            href: mailto,
            cta: "أرسل بريدًا",
            external: false,
          },
        ]
      : []),
    ...(settings.contactPhone
      ? [
          {
            icon: Phone,
            title: "الهاتف",
            value: settings.contactPhone,
            hint: "للتواصل المباشر خلال أوقات العمل.",
            href: `tel:${settings.contactPhone.replace(/\s+/g, "")}`,
            cta: "اتصل الآن",
            external: false,
          },
        ]
      : []),
    ...(whatsapp
      ? [
          {
            icon: MessageCircle,
            title: "واتساب",
            value: settings.whatsapp,
            hint: "محادثة سريعة مع فريق المنصة.",
            href: whatsapp,
            cta: "ابدأ المحادثة",
            external: true,
          },
        ]
      : []),
  ]

  return (
    <>
      <main id="main-content" className="flex-1">
        <PageHero
          eyebrow="نسعد بسماعك"
          title="تواصل معنا"
          description="هل لديك استفسار عن وِرْد، أو اقتراح لتطوير التجربة، أو ملاحظة تخص محتوى؟ فريقنا هنا لمساعدتك عبر القنوات التالية."
        />

        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:py-20">
          <section aria-labelledby="channels-title">
            <h2 id="channels-title" className="text-2xl font-bold">
              قنوات التواصل المباشر
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-on-surface-variant">
              اختر القناة الأنسب لك، وسنحاول الرد في أقرب وقت ممكن.
            </p>
            <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {channels.map((channel) => {
                const Icon = channel.icon
                return (
                  <article
                    key={channel.title}
                    className="flex flex-col rounded-2xl border border-outline-variant bg-card p-6 shadow-[0_20px_45px_-38px_rgba(43,39,32,0.55)]"
                  >
                    <span className="mb-4 flex size-11 items-center justify-center rounded-xl bg-primary-container text-primary">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <h3 className="text-base font-semibold">{channel.title}</h3>
                    <p
                      className="mt-1 text-sm font-medium break-all text-primary"
                      dir={channel.title === "البريد الإلكتروني" || channel.title === "الهاتف" || channel.title === "واتساب" ? "ltr" : undefined}
                    >
                      {channel.value}
                    </p>
                    <p className="mt-2 text-sm leading-7 text-on-surface-variant">
                      {channel.hint}
                    </p>
                    <Button
                      asChild
                      variant="link"
                      className="mt-5 h-auto justify-start gap-2 p-0 text-sm font-semibold"
                    >
                      <a
                        href={channel.href}
                        target={channel.external ? "_blank" : undefined}
                        rel={
                          channel.external ? "noopener noreferrer" : undefined
                        }
                      >
                        {channel.cta}
                        <ArrowUpLeft className="size-4" aria-hidden="true" />
                      </a>
                    </Button>
                  </article>
                )
              })}
            </div>
          </section>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-outline-variant bg-surface-container-low p-6 sm:p-8">
              <h2 className="flex items-center gap-2 text-xl font-bold">
                <Share2 className="size-5 text-primary" aria-hidden="true" />
                حسابات التواصل الاجتماعي
              </h2>
              <p className="mt-2 text-sm leading-7 text-on-surface-variant">
                تابعنا للاطلاع على جديد المنصة ونصائح إنشاء المقاطع القرآنية.
              </p>
              {socials.length > 0 ? (
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {socials.map((key) => (
                    <li key={key}>
                      <a
                        href={settings.socials[key]}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-3 rounded-xl border border-outline-variant bg-card px-4 py-3 text-sm font-medium transition-colors hover:border-primary/40 hover:text-primary"
                      >
                        <span>{SOCIAL_LABELS[key]}</span>
                        <span
                          className="truncate text-xs font-normal text-muted-foreground"
                          dir="ltr"
                        >
                          {hostLabel(settings.socials[key])}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-5 rounded-xl border border-dashed border-outline-variant bg-card p-4 text-sm text-muted-foreground">
                  لم تُضف حسابات تواصل اجتماعي بعد. تابعنا قريبًا أو راسلنا عبر
                  البريد الإلكتروني.
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-primary/25 bg-primary-container/50 p-6 sm:p-8">
              <h2 className="flex items-center gap-2 text-xl font-bold">
                <LifeBuoy className="size-5 text-primary" aria-hidden="true" />
                قبل أن تراسلنا
              </h2>
              <ul className="mt-4 space-y-3 text-sm leading-7 text-on-surface-variant">
                <li>
                  • لمشاكل التصدير أو بطء المعالجة راجع{" "}
                  <Link
                    href="/guide"
                    className="font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    دليل الاستخدام
                  </Link>
                  ؛ غالبًا تجد الحل سريعًا.
                </li>
                <li>
                  • للاستفسار عن الخصوصية أو الشروط راجع{" "}
                  <Link
                    href="/privacy"
                    className="font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    الخصوصية
                  </Link>{" "}
                  و
                  <Link
                    href="/terms"
                    className="font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    الشروط
                  </Link>
                  .
                </li>
                <li>
                  • عند الإبلاغ عن مشكلة في مقطع معيّن، اذكر اسم القارئ والسورة
                  ونطاق الآيات لتسريع المساعدة.
                </li>
              </ul>
              {feedbackMailto ? (
                <a
                  href={feedbackMailto}
                  className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-95 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none"
                >
                  <Send className="size-4" aria-hidden="true" />
                  أرسل ملاحظاتك الآن
                </a>
              ) : null}
            </section>
          </div>
        </div>
      </main>
    </>
  )
}
