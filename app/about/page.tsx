import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, MonitorSmartphone } from "lucide-react"

export const metadata: Metadata = {
  title: "عن المنصة — وِرْد",
  description:
    "وِرْد أداة ويب عربية صُممت لتيسير إعداد مقاطع التلاوة القرآنية القصيرة بوقار وبساطة، بعيداً عن تعقيد برامج المونتاج.",
}

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface text-on-surface">
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-10 sm:py-12">
        <div className="flex flex-col gap-3">
          <h1 className="text-[28px] leading-[38px] font-semibold text-on-surface sm:text-[32px] sm:leading-[42px]">
            عن المنصة
          </h1>
          <p className="max-w-[42rem] text-[16px] leading-[26px] text-pretty text-on-surface-variant">
            وِرْد أداة ويب عربية صُممت لتيسير إعداد مقاطع التلاوة القرآنية القصيرة
            بوقار وبساطة، بعيداً عن تعقيد برامج المونتاج.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <article className="flex flex-col gap-2 rounded-lg border border-outline-variant bg-surface-container-lowest p-6">
            <h2 className="text-[18px] leading-[26px] font-semibold text-on-surface">
              رسالتنا
            </h2>
            <p className="text-[14px] leading-[22px] text-pretty text-on-surface-variant">
              نهدف إلى تمكين كل من يرغب في نشر آيات القرآن الكريم بصيغة ريلز أو
              تيك توك أو شورتس من إخراج مقطع هادئ ومتقن في دقائق معدودة.
            </p>
          </article>

          <article className="flex flex-col gap-2 rounded-lg border border-outline-variant bg-surface-container-lowest p-6">
            <h2 className="text-[18px] leading-[26px] font-semibold text-on-surface">
              مجاني بالكامل
            </h2>
            <p className="text-[14px] leading-[22px] text-pretty text-on-surface-variant">
              يمكنك إنشاء المقاطع وتنزيلها بصيغة MP4 مجاناً دون الحاجة إلى إنشاء
              حساب أو اشتراك، مع حرية إزالة العلامة المائية.
            </p>
          </article>
        </div>

        <article className="flex items-start gap-4 rounded-lg border border-outline-variant bg-surface-container-low p-6">
          <span
            className="mt-0.5 flex size-6 shrink-0 items-center justify-center text-primary"
            aria-hidden="true"
          >
            <MonitorSmartphone className="size-6" />
          </span>
          <div className="flex flex-col gap-1.5">
            <h2 className="text-[16px] leading-6 font-semibold text-on-surface">
              المعالجة والتصدير على جهازك
            </h2>
            <p className="text-[14px] leading-[22px] text-pretty text-on-surface-variant">
              تتم عملية تحرير المقطع ودمج الصوت والآيات وتصدير الفيديو مباشرة
              داخل متصفحك وعلى جهازك، وقد يستغرق ذلك عدة دقائق حسب جهازك وطول
              المقطع.
            </p>
          </div>
        </article>

        <div className="pt-2">
          <Link
            href="/create/recitation"
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-6 py-3.5 text-[14px] leading-5 font-semibold text-primary-foreground transition-opacity duration-200 ease-out hover:opacity-95 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none motion-reduce:transition-none sm:w-auto sm:py-3"
          >
            <span>ابدأ إنشاء فيديو</span>
            <ArrowLeft className="size-[18px]" aria-hidden="true" />
          </Link>
        </div>
      </main>
    </div>
  )
}
