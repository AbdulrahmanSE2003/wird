import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowLeft,
  AudioLines,
  Clapperboard,
  ImageIcon,
  Sparkles,
} from "lucide-react"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "دليل الاستخدام — وِرْد",
  description: "خطوات ونصائح بسيطة لإنشاء مقطع تلاوة في وِرْد.",
}
const steps = [
  {
    icon: AudioLines,
    title: "١. اختر التلاوة",
    body: "اختر القارئ والسورة، ثم حدد بداية الآيات ونهايتها. استمع إلى المعاينة وتأكد أن المدة لا تزيد على دقيقتين ونصف.",
  },
  {
    icon: ImageIcon,
    title: "٢. جهّز شكل المقطع",
    body: "اختر صورة أو فيديو من المكتبة، وحدد شكل المقطع وموضع الخلفية بما يناسب المكان الذي ستنشر فيه.",
  },
  {
    icon: Sparkles,
    title: "٣. نسّق الآيات",
    body: "اختر الخط واللون والحركة التي تحبها. راجع المعاينة وتأكد أن النص واضح على الخلفية.",
  },
  {
    icon: Clapperboard,
    title: "٤. صدّر وراجع",
    body: "اضغط تصدير، وانتظر حتى يجهز الفيديو، ثم نزّله وشاهده كاملًا قبل مشاركته.",
  },
]
const tips = [
  {
    title: "لماذا قد يستغرق التصدير وقتًا؟",
    body: "يجهّز جهازك الفيديو بنفسه. كلما زادت مدة التلاوة، احتاج المقطع وقتًا أطول؛ وتختلف السرعة من جهاز لآخر. إذا طال الانتظار، جرّب مقطعًا أقصر.",
  },
  {
    title: "أثناء تجهيز الفيديو",
    body: "اترك الصفحة مفتوحة والجهاز متصلًا بالشحن إن أمكن. ستظهر لك المرحلة الحالية ونسبة تقدمها عندما تتوفر.",
  },
  {
    title: "الاتصال بالإنترنت",
    body: "تحتاج اتصالًا لتحميل التلاوة والخلفية وتجهيز الأدوات. بعد ذلك يُجهّز الفيديو على جهازك.",
  },
  {
    title: "اختياراتك محفوظة مؤقتًا",
    body: "نحفظ اختيارات المشروع على هذا الجهاز لتتمكن من المتابعة. بعد اكتمال التصدير تُمسح الاختيارات، ويظهر لك زر تنزيل الفيديو.",
  },
  {
    title: "لو حدثت مشكلة",
    body: "تأكد من اتصالك بالإنترنت، ثم حاول مرة أخرى. إذا كان جهازك بطيئًا، أغلق التطبيقات غير المستخدمة أو اختر تلاوة أقصر. اختياراتك لا تُمسح عند فشل التصدير أو إلغائه.",
  },
]
export default function GuidePage() {
  return (
    <div className="bg-surface text-on-surface">
      <div className="mx-auto max-w-5xl space-y-12 px-5 py-12 sm:px-8 sm:py-16">
        <header className="max-w-2xl space-y-4">
          <p className="text-sm font-semibold text-primary">دليل وِرْد</p>
          <h1 className="text-3xl leading-tight font-semibold sm:text-4xl">
            مقطع جميل، خطوة بخطوة
          </h1>
          <p className="leading-8 text-on-surface-variant">
            أهلًا بك في وِرْد. هنا كل ما تحتاج معرفته لتجهيز مقطع تلاوة ومشاركته
            براحة واطمئنان.
          </p>
          <Button asChild>
            <Link href="/create/recitation">
              ابدأ إنشاء مقطع <ArrowLeft className="size-4" />
            </Link>
          </Button>
        </header>
        <section aria-labelledby="steps">
          <h2 id="steps" className="text-2xl font-semibold">
            كيف أبدأ؟
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {steps.map(({ icon: Icon, title, body }) => (
              <article
                key={title}
                className="space-y-3 rounded-xl border bg-card p-6"
              >
                <Icon aria-hidden="true" className="size-6 text-primary" />
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm leading-7 text-muted-foreground">
                  {body}
                </p>
              </article>
            ))}
          </div>
        </section>
        <section aria-labelledby="tips">
          <h2 id="tips" className="text-2xl font-semibold">
            نصائح تساعدك
          </h2>
          <div className="mt-5 divide-y overflow-hidden rounded-xl border bg-card">
            {tips.map((tip) => (
              <article key={tip.title} className="space-y-2 p-5 sm:p-6">
                <h3 className="font-semibold">{tip.title}</h3>
                <p className="text-sm leading-7 text-muted-foreground">
                  {tip.body}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
