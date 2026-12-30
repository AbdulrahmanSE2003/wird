import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowLeft,
  BookOpenText,
  HeartHandshake,
  MonitorSmartphone,
  ShieldCheck,
  Sparkles,
} from "lucide-react"
import { PageHero } from "@/components/site/page-hero"
import { Button } from "@/components/ui/button"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "عن المنصة",
  description:
    "تعرّف على وِرْد: أداة ويب عربية مجانية لإنشاء مقاطع تلاوة قرآنية قصيرة بجودة عالية، بمعالجة محلية داخل المتصفح ودون الحاجة إلى حساب.",
  path: "/about",
})

const values = [
  {
    icon: Sparkles,
    title: "رسالتنا",
    body: "تمكين كل من يرغب في نشر آيات القرآن الكريم بصيغة ريلز أو تيك توك أو شورتس من إخراج مقطع هادئ ومتقن في دقائق معدودة، دون تعقيد برامج المونتاج.",
  },
  {
    icon: HeartHandshake,
    title: "مجاني بالكامل",
    body: "يمكنك إنشاء المقاطع وتنزيلها بصيغة MP4 مجانًا دون اشتراك أو حساب، مع حرية إظهار العلامة المائية أو إخفائها.",
  },
  {
    icon: ShieldCheck,
    title: "الخصوصية أولًا",
    body: "لا نحتفظ بمشاريعك على الخادم. تُحفظ اختياراتك مؤقتًا في متصفحك لمدة ساعتين من آخر تعديل، ويُجهَّز الفيديو ويُصدَّر على جهازك مباشرة.",
  },
  {
    icon: MonitorSmartphone,
    title: "تجربة عربية متقنة",
    body: "واجهة كاملة من اليمين إلى اليسار، بخطوط قرآنية واضحة وأدوات مدروسة تجعل العمل مريحًا على الهاتف والحاسوب.",
  },
]

export default function AboutPage() {
  return (
    <>
      <main id="main-content" className="flex-1">
        <PageHero
          eyebrow="عن وِرْد"
          title="أداة عربية لتيسير نشر آيات الله بجمال وإتقان"
          description="وِرْد منصة ويب عربية صُممت لتيسير إعداد مقاطع التلاوة القرآنية القصيرة بوقار وبساطة، بعيدًا عن تعقيد برامج المونتاج، وبتجربة تحترم وقتك وخصوصيتك."
        />

        <section
          aria-labelledby="values-title"
          className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:py-20"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-primary">قيمنا ومبادئنا</p>
            <h2
              id="values-title"
              className="mt-2 text-2xl font-bold sm:text-3xl"
            >
              لماذا وِرْد؟
            </h2>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {values.map((item) => {
              const Icon = item.icon
              return (
                <article
                  key={item.title}
                  className="rounded-2xl border border-outline-variant bg-card p-6 shadow-[0_18px_40px_-36px_rgba(43,39,32,0.5)]"
                >
                  <span className="mb-4 flex size-10 items-center justify-center rounded-xl bg-primary-container text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-lg font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-on-surface-variant">
                    {item.body}
                  </p>
                </article>
              )
            })}
          </div>
        </section>

        <section className="border-y border-outline-variant bg-surface-container-low">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-14 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-semibold text-primary">
                <BookOpenText className="size-4" aria-hidden="true" />
                كيف نعمل؟
              </p>
              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                شفافية في البيانات والمعالجة
              </h2>
              <div className="mt-5 space-y-4 text-sm leading-8 text-on-surface-variant">
                <p>
                  تعتمد المنصة على متصفحك في تجهيز المقطع: تُحمَّل التلاوة والخلفية
                  عند اختيارهما، ثم يدمج المتصفح الصوت والنص والفيديو ويصدّر
                  النتيجة بصيغة MP4. لذلك تختلف مدة التصدير حسب جهازك وطول
                  التلاوة.
                </p>
                <p>
                  نصوص الآيات والتلاوات والتفسير تُجلب عبر خدمات{" "}
                  <a
                    href="https://quran.foundation"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    Quran Foundation
                  </a>{" "}
                  وتعرض دون تعديل على نص المصحف، مع الإشارة إلى المصدر بوضوح
                  داخل الواجهة. أما مكتبة الخلفيات فتدار بعناية لتناسب الأجواء
                  الهادئة للمقاطع القرآنية.
                </p>
                <p>
                  وِرْد أداة مستقلة لا تنسب لنفسها ملكية النصوص أو التسجيلات،
                  ونرحب بملاحظاتكم التي تساعدنا على تحسين التجربة باستمرار.
                </p>
              </div>
            </div>

            <aside className="rounded-2xl border border-outline-variant bg-card p-6">
              <h3 className="text-base font-semibold">في سطور</h3>
              <dl className="mt-4 space-y-4 text-sm">
                {[
                  ["نوع الخدمة", "أداة ويب مجانية لإنشاء مقاطع قرآنية"],
                  ["بدون حساب", "نعم، لا يتطلب تسجيلًا"],
                  ["أقصى مدة للمقطع", "١٥٠ ثانية"],
                  ["أبعاد التصدير", "9:16 • 1:1 • 16:9"],
                  ["المعالجة", "داخل متصفح المستخدم"],
                  ["صيغة الفيديو", "MP4"],
                ].map(([term, value]) => (
                  <div
                    key={term}
                    className="flex items-start justify-between gap-4 border-b border-outline-variant pb-3 last:border-b-0 last:pb-0"
                  >
                    <dt className="text-muted-foreground">{term}</dt>
                    <dd className="text-end font-medium text-on-surface">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <Button
                asChild
                size="xl"
                className="mt-6 h-auto w-full gap-2 rounded-xl px-5 py-3"
              >
                <Link href="/create/recitation">
                  ابدأ إنشاء فيديو
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </aside>
          </div>
        </section>
      </main>
    </>
  )
}
