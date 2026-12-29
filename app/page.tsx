import Link from "next/link"
import {
  ArrowLeft,
  AudioLines,
  ImageIcon,
  Clapperboard,
  Captions,
  MonitorSmartphone,
  SlidersHorizontal,
} from "lucide-react"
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
    body: "تتم معالجة الفيديو وتصديره بصيغة MP4 على جهازك؛ وتعتمد مدة التصدير على قدراته وطول المقطع.",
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
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-7 py-3.5 text-[14px] leading-5 font-semibold text-primary-foreground transition-opacity duration-200 ease-out hover:opacity-95 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none motion-reduce:transition-none"
                >
                  <span>ابدأ إنشاء فيديو</span>
                  <ArrowLeft className="size-5" aria-hidden="true" />
                </Link>

                <span className="text-[14px] leading-[22px] text-on-surface-variant">
                  الحد الأقصى للمقطع ١٥٠ ثانية • بدون علامة مائية إجبارية
                </span>
                <Link
                  href="/guide"
                  className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                >
                  دليل الاستخدام
                </Link>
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

        <section
          className="mx-auto max-w-6xl px-5 py-14 sm:px-6 lg:py-20"
          aria-labelledby="features-title"
        >
          <div className="max-w-2xl space-y-3">
            <p className="text-sm font-semibold text-primary">
              صُمّم للعناية بالتفاصيل
            </p>
            <h2
              id="features-title"
              className="text-2xl font-semibold sm:text-3xl"
            >
              مساحة واحدة، من التلاوة إلى المقطع
            </h2>
            <p className="leading-7 text-on-surface-variant">
              اختر ما يناسب رسالتك وراجع النتيجة قبل نشرها، بخطوات واضحة وأدوات
              بسيطة.
            </p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              {
                icon: AudioLines,
                title: "تلاوة تناسب مقطعك",
                body: "اختر القارئ والسورة والآيات، واستمع إلى المقطع قبل الانتقال للتصميم. مدة التلاوة حتى ١٥٠ ثانية.",
              },
              {
                icon: Captions,
                title: "نص واضح ومقروء",
                body: "اختر الخط واللون وموضع الآيات، وجرب ظهور الآية أو التلاشي مع توقيت التلاوة.",
              },
              {
                icon: SlidersHorizontal,
                title: "مقاس يناسب منصتك",
                body: "اختر خلفية من المكتبة واضبطها لمقطع عمودي أو أفقي أو مربع، ثم راجع المعاينة.",
              },
            ].map(({ icon: Icon, title, body }) => (
              <article
                key={title}
                className="rounded-xl border border-outline-variant bg-surface-container-lowest p-6"
              >
                <Icon aria-hidden="true" className="mb-5 size-6 text-primary" />
                <h3 className="mb-2 text-lg font-semibold">{title}</h3>
                <p className="text-sm leading-7 text-on-surface-variant">
                  {body}
                </p>
              </article>
            ))}
          </div>
        </section>
        <section className="border-t border-outline-variant bg-surface-container-low">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-14 sm:px-6 md:grid-cols-2 lg:py-20">
            <div>
              <MonitorSmartphone
                aria-hidden="true"
                className="mb-4 size-7 text-primary"
              />
              <h2 className="text-2xl font-semibold">مقطعك يُجهّز على جهازك</h2>
              <p className="mt-3 max-w-md leading-7 text-on-surface-variant">
                تُحمّل التلاوة والخلفية عبر الإنترنت، ثم يدمج المتصفح الصوت والنص
                والفيديو محليًا. تختلف مدة التصدير حسب جهازك وطول التلاوة.
              </p>
            </div>
            <div className="space-y-5">
              <h2 className="text-xl font-semibold">قبل أن تبدأ</h2>
              <div>
                <h3 className="font-semibold">هل أحتاج إلى حساب؟</h3>
                <p className="mt-1 text-sm leading-6 text-on-surface-variant">
                  لا، يمكنك إنشاء المقطع دون تسجيل حساب.
                </p>
              </div>
              <div>
                <h3 className="font-semibold">
                  هل يمكن إزالة العلامة المائية؟
                </h3>
                <p className="mt-1 text-sm leading-6 text-on-surface-variant">
                  نعم، يمكنك إظهارها أو إخفاؤها من إعدادات النص.
                </p>
              </div>
              <div>
                <h3 className="font-semibold">أين أجد الفيديو؟</h3>
                <p className="mt-1 text-sm leading-6 text-on-surface-variant">
                  بعد اكتمال التصدير ستجد المعاينة وزر التنزيل في صفحة التصدير.
                  راجع المقطع قبل مشاركته.
                </p>
              </div>
              <Link
                href="/create/recitation"
                className="inline-flex items-center gap-2 font-semibold text-primary hover:underline"
              >
                ابدأ إنشاء مقطع <ArrowLeft className="size-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
