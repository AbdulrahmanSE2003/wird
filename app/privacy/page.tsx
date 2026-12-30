import type { Metadata } from "next"
import Link from "next/link"
import { Mail, ShieldCheck } from "lucide-react"
import { PageHero } from "@/components/site/page-hero"
import { Button } from "@/components/ui/button"
import { pageMetadata } from "@/lib/seo"
import { getPublicSiteSettings } from "@/lib/settings/queries"

export const metadata: Metadata = pageMetadata({
  title: "سياسة الخصوصية",
  description:
    "سياسة الخصوصية في وِرْد: لا حسابات، لا سجل مشاريع على الخادم، والمعالجة والتصدير يتمان على جهازك داخل المتصفح.",
  path: "/privacy",
})

const items = [
  {
    title: "حفظ مؤقت لتقدمك",
    body: "تُحفظ اختيارات مشروعك (القارئ، الآيات، الخلفية، إعدادات النص) في متصفحك لمدة ساعتين من آخر تعديل لتتمكن من متابعة العمل، ثم تُمسح تلقائيًا، كما تُمسح بعد اكتمال التصدير. يمكنك أيضًا مسح بيانات الموقع من إعدادات متصفحك في أي وقت.",
  },
  {
    title: "قوالب المظهر التي تحفظها",
    body: "إذا حفظت قالب مظهر من زر «القوالب»، يبقى محفوظًا في متصفحك حتى تحذفه بنفسك أو تمسح بيانات الموقع؛ فالقوالب لا تنتهي بمرور الوقت.",
  },
  {
    title: "لا يتطلب حسابًا أو تسجيلًا",
    body: "لا توجد حسابات مستخدمين ولا ملفات شخصية ولا تسجيل دخول لاستخدام منصة وِرْد. لا نجمع اسمك أو بريدك الإلكتروني لمجرد استخدام الأداة.",
  },
  {
    title: "لا نحفظ سجل مشاريع على الخادم",
    body: "لا تحتفظ المنصة بسجل للمقاطع التي أنشأتها أو لاختياراتك على خوادمها، ولا نرفع ملفات الفيديو الناتجة إلى أي مكان.",
  },
  {
    title: "المعالجة والتصدير على جهازك",
    body: "تتم عملية تجهيز المقطع ودمج الصوت والآيات وتصدير الفيديو محليًا داخل متصفحك على جهازك. تُجلب فقط ملفات التلاوة والخلفيات من خدمات المنصة عند اختيارها.",
  },
  {
    title: "الصورة التي ترفعها من جهازك",
    body: "إذا اخترت استخدام صورة خاصة كخلفية، تبقى داخل متصفحك كرابط مؤقت ولا تُرفع إلى خوادمنا. لا تُحفظ الصورة ضمن اختيارات المشروع المحفوظة محليًا.",
  },
  {
    title: "بيانات القرآن الكريم ومصادرها",
    body: "تُجلب نصوص الآيات والتلاوات والتفسير عبر خدمات Quran Foundation المرتبطة بالمنصة. تخضع معالجة تلك الخدمات لسياساتها الخاصة، ولا نرسل إليها بيانات شخصية عنك.",
  },
  {
    title: "سجلات الاستضافة التقنية",
    body: "قد تعالج خدمات الاستضافة والبنية التحتية سجلات تقنية اعتيادية مثل عنوان IP ووقت الطلب ونوع المتصفح لأغراض تشغيل الخدمة وتأمينها وتحسين أدائها.",
  },
  {
    title: "التواصل معنا وحقوقك",
    body: "عند مراسلتنا عبر البريد الإلكتروني نستخدم بياناتك للرد على استفسارك فقط. يمكنك طلب مراجعة أو حذف أي مراسلات سابقة عبر نفس البريد.",
  },
]

export default async function PrivacyPage() {
  const settings = await getPublicSiteSettings()
  return (
    <>
      <main id="main-content" className="flex-1">
        <PageHero
          eyebrow="الثقة والشفافية"
          title="سياسة الخصوصية"
          description="نحرص على توضيح آلية عمل وِرْد بشفافية تامة: لا حسابات، ولا مشاريع محفوظة على خوادمنا، والتجهيز يتم على جهازك."
        />
        <div className="mx-auto max-w-4xl px-5 py-14 sm:px-8 lg:py-20">
          <div className="mb-8 flex items-start gap-3 rounded-2xl border border-primary/25 bg-primary-container/50 p-4 text-sm leading-7 text-on-surface-variant">
            <ShieldCheck
              className="mt-0.5 size-5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <p>
              باختصار: نُقلّل ما نجمعه إلى الحد الأدنى، ولا نبيع بياناتك ولا
              نستخدمها لأغراض إعلانية.
            </p>
          </div>
          <div className="divide-y divide-outline-variant overflow-hidden rounded-2xl border border-outline-variant bg-card">
            {items.map((item) => (
              <section key={item.title} className="p-5 sm:p-6">
                <h2 className="text-base font-semibold text-on-surface">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-7 text-on-surface-variant">
                  {item.body}
                </p>
              </section>
            ))}
          </div>
          {settings.contactEmail ? (
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-outline-variant bg-surface-container-low p-5">
              <p className="text-sm leading-7 text-on-surface-variant">
                لأي استفسار بخصوص الخصوصية تواصل معنا على{" "}
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="font-semibold text-primary underline-offset-4 hover:underline"
                  dir="ltr"
                >
                  {settings.contactEmail}
                </a>
              </p>
              <Button
                asChild
                variant="outline"
                className="gap-2 rounded-xl border-outline-variant bg-card"
              >
                <Link href="/contact">
                  <Mail className="size-4 text-primary" aria-hidden="true" />
                  صفحة التواصل
                </Link>
              </Button>
            </div>
          ) : null}
        </div>
      </main>
    </>
  )
}
