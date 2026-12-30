import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowLeft,
  AudioLines,
  Clapperboard,
  ImageIcon,
  Lightbulb,
  Sparkles,
} from "lucide-react"
import { PageHero } from "@/components/site/page-hero"
import { Button } from "@/components/ui/button"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "دليل الاستخدام",
  description:
    "خطوات ونصائح عملية لإنشاء مقطع تلاوة قرآنية في وِرْد: اختيار القارئ والآيات، الخلفية، تنسيق النص، والتصدير من المتصفح.",
  path: "/guide",
})

const steps = [
  {
    icon: AudioLines,
    title: "اختر التلاوة",
    body: "اختر القارئ والسورة، ثم حدد بداية الآيات ونهايتها. استمع إلى المعاينة وتأكد أن المدة لا تزيد على دقيقتين ونصف (١٥٠ ثانية).",
  },
  {
    icon: ImageIcon,
    title: "جهّز شكل المقطع",
    body: "اختر صورة أو فيديو من المكتبة، أو استخدم صورتك الخاصة، وحدد أبعاد المقطع بما يناسب المنصة التي ستنشر عليها.",
  },
  {
    icon: Sparkles,
    title: "نسّق الآيات",
    body: "اختر الخط واللون والحركة التي تحبها، وأضف التفسير إن رغبت. راجع المعاينة وتأكد أن النص واضح على الخلفية.",
  },
  {
    icon: Clapperboard,
    title: "صدّر وراجع",
    body: "اضغط تصدير، وانتظر حتى يجهز الفيديو، ثم نزّله وشاهده كاملًا قبل مشاركته للتأكد من دقة الآيات وملاءمتها.",
  },
]

const tips = [
  {
    title: "لماذا قد يستغرق التصدير وقتًا؟",
    body: "يجهّز جهازك الفيديو بنفسه. كلما زادت مدة التلاوة، احتاج المقطع وقتًا أطول؛ وتختلف السرعة من جهاز لآخر. إذا طال الانتظار، جرّب مقطعًا أقصر أو أغلق التطبيقات غير المستخدمة.",
  },
  {
    title: "أثناء تجهيز الفيديو",
    body: "اترك الصفحة مفتوحة والجهاز متصلًا بالشحن إن أمكن. ستظهر لك المرحلة الحالية ونسبة تقدمها، ويُعرض عليك «زاد الانتظار» من الأحاديث والتفسير بما ينفع وقتك.",
  },
  {
    title: "الاتصال بالإنترنت",
    body: "تحتاج اتصالًا لتحميل التلاوة والخلفية وتجهيز الأدوات. بعد ذلك يُجهَّز الفيديو على جهازك، فلا يُرفع مشروعك إلى خادمنا.",
  },
  {
    title: "اختياراتك محفوظة مؤقتًا",
    body: "نحفظ اختيارات المشروع على هذا الجهاز لمدة ساعتين من آخر تعديل لتتمكن من المتابعة، ثم تُمسح تلقائيًا. بعد اكتمال التصدير تُمسح الاختيارات فورًا، ويظهر لك زر تنزيل الفيديو.",
  },
  {
    title: "نصائح للحصول على مقطع أجمل",
    body: "اختر خلفية هادئة لا تزاحم النص، وحافظ على تباين واضح بين لون الآيات والخلفية، وراجع المعاينة على مقاس الهاتف قبل النشر.",
  },
  {
    title: "لو حدثت مشكلة",
    body: "تأكد من اتصالك بالإنترنت، ثم حاول مرة أخرى. إذا كان جهازك بطيئًا، جرّب متصفحًا حديثًا أو اختر تلاوة أقصر. اختياراتك لا تُمسح عند فشل التصدير أو إلغائه.",
  },
]

export default function GuidePage() {
  return (
    <>
      <main id="main-content" className="flex-1">
        <PageHero
          eyebrow="دليل وِرْد"
          title="مقطع جميل، خطوة بخطوة"
          description="أهلًا بك في وِرْد. هنا كل ما تحتاج معرفته لتجهيز مقطع تلاوة ومشاركته براحة واطمئنان."
        >
          <Button asChild size="xl" className="h-auto gap-2 rounded-xl px-5 py-3">
            <Link href="/create/recitation">
              ابدأ إنشاء مقطع
              <ArrowLeft className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </PageHero>

        <div className="mx-auto max-w-5xl space-y-14 px-5 py-14 sm:px-8 lg:py-20">
          <section aria-labelledby="steps">
            <h2 id="steps" className="text-2xl font-bold">
              كيف أبدأ؟
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {steps.map(({ icon: Icon, title, body }, index) => (
                <article
                  key={title}
                  className="relative space-y-3 rounded-2xl border border-outline-variant bg-card p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-primary-container text-primary">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <span className="font-sans text-3xl font-bold text-outline-variant/80 tabular-nums">
                      {["٠١", "٠٢", "٠٣", "٠٤"][index]}
                    </span>
                  </div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="text-sm leading-7 text-on-surface-variant">
                    {body}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section aria-labelledby="tips">
            <h2
              id="tips"
              className="flex items-center gap-2 text-2xl font-bold"
            >
              <Lightbulb className="size-5 text-primary" aria-hidden="true" />
              نصائح تساعدك
            </h2>
            <div className="mt-6 divide-y divide-outline-variant overflow-hidden rounded-2xl border border-outline-variant bg-card">
              {tips.map((tip) => (
                <article key={tip.title} className="space-y-2 p-5 sm:p-6">
                  <h3 className="font-semibold">{tip.title}</h3>
                  <p className="text-sm leading-7 text-on-surface-variant">
                    {tip.body}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-primary/25 bg-primary-container/60 p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <h2 className="text-xl font-bold">جاهز للتطبيق؟</h2>
              <p className="mt-1 text-sm leading-7 text-on-surface-variant">
                جرّب الخطوات الآن وأنشئ أول مقطع لك خلال دقائق.
              </p>
            </div>
            <Button
              asChild
              size="xl"
              className="h-auto shrink-0 gap-2 rounded-xl px-5 py-3"
            >
              <Link href="/create/recitation">
                ابدأ إنشاء مقطع
                <ArrowLeft className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </section>
        </div>
      </main>
    </>
  )
}
