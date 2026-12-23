import Link from "next/link"
import { ArrowLeft, AudioLines, ImageIcon, Clapperboard } from "lucide-react"
import MockupPreview from "@/components/layout/MockupPreview"

const steps = [
  {
    icon: AudioLines,
    title: "١. اختر التلاوة والآيات",
    body: "حدد القارئ المفضل لديك، واختر السورة ونطاق الآيات مع معاينة صوتية فورية للمدة.",
  },
  {
    icon: ImageIcon,
    title: "٢. أضف الخلفية والنص",
    body: "انتقِ مشهداً هادئاً من مكتبة الفيديو والصور، واضبط ظهور الآيات بخط قرآني متقن.",
  },
  {
    icon: Clapperboard,
    title: "٣. صدّر المقطع مباشرة",
    body: "تتم معالجة الفيديو وتصديره بصيغة MP4 على جهازك مباشرة دون رفع أو انتظار خوادم.",
  },
]

export default function Page() {
  return (
    <div className="flex min-h-screen flex-col bg-surface text-on-surface">
      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Copy */}
            <div className="flex flex-col items-start gap-6 lg:col-span-7">
              <h1 className="max-w-[14ch] text-[34px] leading-[1.2] font-bold tracking-[0px] text-balance text-on-surface sm:max-w-none sm:text-[44px] sm:leading-[56px]">
                أنشئ مقاطع تلاوة قرآنية هادئة في دقائق
              </h1>
              <p className="max-w-[42rem] text-[16px] leading-[26px] text-pretty text-on-surface-variant">
                أداة عربية بسيطة لتصميم فيديوهات عمودية متوافقة مع ريلز وتيك توك
                وشورتس. اختر القارئ والآيات والخلفية، ثم صدّر المقطع مباشرة من
                متصفحك دون تسجيل حساب أو تعقيد.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/create/recitation"
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-7 py-3.5 text-[14px] leading-5 font-semibold text-primary-foreground transition-opacity duration-150 hover:opacity-95 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none"
                >
                  <span>ابدأ إنشاء فيديو</span>
                  <ArrowLeft className="size-5" aria-hidden="true" />
                </Link>

                <span className="text-[14px] leading-[22px] text-on-surface-variant">
                  الحد الأقصى للمقطع ٦٠ ثانية • بدون علامة مائية إجبارية
                </span>
              </div>
            </div>

            {/* 9:16 Preview */}
            <MockupPreview />
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="border-t border-outline-variant bg-surface-container-low"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12 lg:py-16">
            <div className="flex max-w-xl flex-col gap-2">
              <h2 className="text-[28px] leading-[38px] font-semibold text-on-surface sm:text-[32px] sm:leading-[42px]">
                كيف يعمل وِرْد؟
              </h2>
              <p className="text-[14px] leading-[22px] text-on-surface-variant">
                ثلاث خطوات واضحة تفصلك عن فيديو جاهز للنشر بجودة عالية.
              </p>
            </div>

            <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
              {steps.map((step) => {
                const Icon = step.icon
                return (
                  <article
                    key={step.title}
                    className="flex h-full flex-col gap-3 rounded-lg border border-outline-variant bg-surface-container-lowest p-6 shadow-sm"
                  >
                    <header className="flex items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary-container text-on-primary-container">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <h3 className="text-[18px] leading-[26px] font-semibold text-on-surface">
                        {step.title}
                      </h3>
                    </header>
                    <p className="text-[14px] leading-[22px] text-on-surface-variant">
                      {step.body}
                    </p>
                  </article>
                )
              })}
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
