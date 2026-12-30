import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowLeft,
  AudioLines,
  BookHeart,
  BookOpenText,
  Captions,
  CheckCircle2,
  ChevronDown,
  CircleStar,
  Clapperboard,
  Clock,
  Film,
  ImageIcon,
  Layers,
  MonitorSmartphone,
  Play,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react"
import MockupPreview from "@/components/layout/MockupPreview"
import { JsonLd } from "@/components/seo/json-ld"
import { Button } from "@/components/ui/button"
import { pageMetadata } from "@/lib/seo"
import {
  absoluteUrl,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
} from "@/lib/site"

export const metadata: Metadata = pageMetadata({
  title: `${SITE_NAME} | ${SITE_TAGLINE}`,
  description: SITE_DESCRIPTION,
  path: "/",
  absoluteTitle: true,
})

const steps = [
  {
    icon: AudioLines,
    title: "اختر التلاوة والآيات",
    body: "حدد القارئ المفضل لديك، ثم اختر السورة ونطاق الآيات مع معاينة صوتية فورية ومدة المقطع قبل المتابعة.",
  },
  {
    icon: ImageIcon,
    title: "أضف الخلفية والنص",
    body: "انتقِ مشهدًا هادئًا من مكتبة الصور والفيديوهات، واضبط ظهور الآيات بخط قرآني متقن وألوان متناسقة.",
  },
  {
    icon: Clapperboard,
    title: "صدّر المقطع مباشرة",
    body: "يعالج متصفحك الفيديو ويصدّره بصيغة MP4 على جهازك دون رفع مشروعك إلى أي خادم، جاهزًا للنشر.",
  },
]

const features = [
  {
    icon: AudioLines,
    title: "تلاوات مختارة بعناية",
    body: "تلاوات لعدد من القراء المعروفين مع إمكانية قص نطاق الآيات بدقة والاستماع قبل التصميم.",
  },
  {
    icon: Captions,
    title: "خطوط قرآنية متعددة",
    body: "خط حفص العثماني وخطوط عربية أنيقة، مع تحكم في الحجم واللون والحركة وموضع الآيات.",
  },
  {
    icon: Film,
    title: "مكتبة خلفيات غنية",
    body: "صور وفيديوهات هادئة من الطبيعة والمشاهد الإسلامية، مع إمكانية استخدام صورتك الخاصة أيضًا.",
  },
  {
    icon: BookHeart,
    title: "زاد الانتظار",
    body: "أثناء تجهيز الفيديو تظهر أحاديث وأذكار وتفسير ميسر تملأ وقت الانتظار بما ينفع.",
  },
  {
    icon: BookOpenText,
    title: "تفسير ميسر للآيات",
    body: "أضف تفسير الآيات المختارة ليظهر مع النص في المقطع، بمصادر موثوقة من Quran Foundation.",
  },
  {
    icon: SlidersHorizontal,
    title: "مقاسات تناسب كل منصة",
    body: "صدّر مقطعك عموديًا 9:16 للريلز والشورتس، أو مربعًا 1:1، أو أفقيًا 16:9، بحرية كاملة.",
  },
]

const trustPoints = [
  {
    icon: ShieldCheck,
    title: "مجاني بالكامل",
    body: "دون اشتراكات أو رسوم خفية",
  },
  {
    icon: MonitorSmartphone,
    title: "خصوصية أولًا",
    body: "التصدير يتم داخل متصفحك",
  },
  { icon: Clock, title: "حتى ١٥٠ ثانية", body: "مدة مناسبة لكل المنصات" },
  {
    icon: CircleStar,
    title: "بدون علامة إجبارية",
    body: "تحكم كامل في هوية مقطعك",
  },
]

const ratios = [
  {
    label: "عمودي 9:16",
    hint: "ريلز • تيك توك • شورتس",
    image: "/assets/images/islamic/mosque.jpg",
    verse: "وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا",
    chip: "المزمل ٤",
  },
  {
    label: "مربع 1:1",
    hint: "منشورات إنستغرام وفيسبوك",
    image: "/assets/images/water/waterfall.jpg",
    verse: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
    chip: "الرعد ٢٨",
  },
  {
    label: "أفقي 16:9",
    hint: "يوتيوب والعروض التقديمية",
    image: "/assets/images/peace/dreamy_forest.jpg",
    verse: "إِنَّا نَحْنُ نَزَّلْنَا الذِّكْرَ وَإِنَّا لَهُ لَحَافِظُونَ",
    chip: "الحجر ٩",
  },
]

const faqs = [
  {
    q: "هل استخدام وِرْد مجاني؟",
    a: "نعم، وِرْد مجاني بالكامل. يمكنك إنشاء المقاطع وتنزيلها بصيغة MP4 دون رسوم أو اشتراكات، ومع إمكانية إخفاء العلامة المائية.",
  },
  {
    q: "هل أحتاج إلى إنشاء حساب؟",
    a: "لا، لا يتطلب وِرْد أي تسجيل أو حساب. اختر التلاوة والخلفية وابدأ التصميم مباشرة، وتُحفظ اختياراتك مؤقتًا في متصفحك لمدة ساعتين من آخر تعديل.",
  },
  {
    q: "ما مدة المقطع الأقصى؟",
    a: "يمكنك إنشاء مقاطع تصل مدتها إلى ١٥٠ ثانية (دقيقتين ونصف)، وهي مناسبة لمعظم منصات الريلز والفيديوهات القصيرة.",
  },
  {
    q: "هل تُرفع ملفاتي إلى الخادم؟",
    a: "لا. يتم تجهيز الفيديو ودمج الصوت والنص والتصدير داخل متصفحك على جهازك. تُحمَّل التلاوات والخلفيات من الإنترنت فقط عند اختيارها.",
  },
  {
    q: "ما هي مصادر بيانات القرآن الكريم؟",
    a: "نص المصحف والتلاوات والتفسير تُجلب عبر Quran Foundation وتعرض دون تعديل على نص المصحف، مع الإشارة إلى المصدر في الواجهة.",
  },
  {
    q: "هل يمكنني استخدام خط خاص أو خلفية خاصة؟",
    a: "نعم، يمكنك رفع صورة من جهازك واستخدامها كخلفية للمقطع بدلًا من مكتبة الخلفيات، مع التحكم في حجم الآيات ولونها وحركتها.",
  },
]

export default async function Page() {
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  }
  const appLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: SITE_NAME,
    url: absoluteUrl("/"),
    description: SITE_DESCRIPTION,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Web Browser",
    inLanguage: "ar",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    featureList: [
      "إنشاء مقاطع تلاوة قرآنية",
      "قص التلاوة وتحديد الآيات",
      "خطوط قرآنية متعددة",
      "مكتبة صور وفيديوهات",
      "تفسير ميسر",
      "زاد الانتظار",
      "تصدير MP4 داخل المتصفح",
    ],
  }

  return (
    <>
      <JsonLd data={appLd} />
      <JsonLd data={faqLd} />
      <main id="main-content" className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_60%_at_85%_0%,var(--primary-container),transparent_65%),radial-gradient(50%_50%_at_10%_100%,rgba(223,231,207,0.35),transparent_70%)]"
          />
          <div className="relative mx-auto max-w-6xl px-5 pt-12 pb-16 sm:px-6 lg:pt-20 lg:pb-24">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="flex flex-col items-start gap-6 lg:col-span-7">
                <h1 className="max-w-[16ch] text-[34px] leading-[1.25] font-bold tracking-tight text-balance text-on-surface sm:max-w-[18ch] sm:text-[50px] sm:leading-[1.2]">
                  أنشئ مقاطع تلاوة قرآنية{" "}
                  <span className="relative inline-block whitespace-nowrap text-primary">
                    هادئة ومتقنة
                  </span>
                  في دقائق
                </h1>
                <p className="max-w-[44rem] text-base leading-8 text-pretty text-on-surface-variant sm:text-lg">
                  {SITE_NAME} أداة عربية متكاملة لتصميم فيديوهات جاهزة للنشر على
                  ريلز وتيك توك وشورتس. اختر القارئ والآيات والخلفية، ثم صدّر
                  المقطع مباشرة من متصفحك دون حساب أو تعقيد.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <Button asChild size="xl">
                    <Link href="/create/recitation">
                      ابدأ إنشاء فيديو
                      <ArrowLeft className="size-4" aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="xl">
                    <Link href="/guide">
                      <Play
                        className="size-4 text-primary"
                        aria-hidden="true"
                      />
                      تعرّف على الخطوات
                    </Link>
                  </Button>
                </div>

                <ul className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-xs text-on-surface-variant sm:text-sm">
                  {[
                    "بدون تسجيل أو حساب",
                    "بدون علامة مائية إجبارية",
                    "معالجة داخل المتصفح",
                    "مدة تصل إلى ١٥٠ ثانية",
                  ].map((item) => (
                    <li key={item} className="inline-flex items-center gap-1.5">
                      <CheckCircle2
                        className="size-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative flex justify-center lg:col-span-5 lg:justify-start">
                <div
                  aria-hidden="true"
                  className="absolute top-1/2 left-1/2 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/15 blur-3xl"
                />
                <MockupPreview />
                <div className="absolute top-16 -right-2 hidden rounded-2xl border border-outline-variant bg-card/95 px-3.5 py-3 text-xs shadow-lg backdrop-blur-sm sm:block lg:-right-6">
                  <p className="flex items-center gap-1.5 font-semibold text-on-surface">
                    <BookHeart
                      className="size-3.5 text-primary"
                      aria-hidden="true"
                    />
                    زاد الانتظار
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    أحاديث وتفسير أثناء التجهيز
                  </p>
                </div>
                <div className="absolute bottom-16 -left-2 hidden rounded-2xl border border-outline-variant bg-card/95 px-3.5 py-3 text-xs shadow-lg backdrop-blur-sm sm:block lg:-left-4">
                  <p className="flex items-center gap-1.5 font-semibold text-on-surface">
                    <Layers
                      className="size-3.5 text-primary"
                      aria-hidden="true"
                    />
                    ٣ أبعاد للتصدير
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    9:16 • 1:1 • 16:9
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Trust strip */}
        <section
          aria-label="مزايا سريعة"
          className="border-y border-outline-variant bg-surface-container-low"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-5 py-8 sm:px-6 lg:grid-cols-4">
            {trustPoints.map((item) => {
              const Icon = item.icon
              return (
                <div key={item.title} className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-container text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-on-surface">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                      {item.body}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="mx-auto max-w-6xl px-5 py-16 sm:px-6 lg:py-24"
        >
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold text-primary">ثلاث خطوات فقط</p>
            <h2 className="mt-2 text-2xl leading-snug font-bold text-balance sm:text-4xl">
              من اختيار التلاوة إلى مقطع جاهز للنشر
            </h2>
            <p className="mt-3 text-sm leading-7 text-on-surface-variant sm:text-base">
              واجهة واضحة باللغة العربية تقودك خطوة بخطوة، مع معاينة مباشرة قبل
              التصدير.
            </p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {steps.map((step, index) => {
              const Icon = step.icon
              return (
                <article
                  key={step.title}
                  className="relative flex h-full flex-col gap-3 rounded-2xl border border-outline-variant bg-card p-6 shadow-[0_18px_40px_-34px_rgba(43,39,32,0.5)] transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 motion-reduce:transform-none"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-primary-container text-primary">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="font-sans text-3xl font-bold text-outline-variant/80 tabular-nums">
                      {["٠١", "٠٢", "٠٣"][index]}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold">{step.title}</h3>
                  <p className="text-sm leading-7 text-on-surface-variant">
                    {step.body}
                  </p>
                </article>
              )
            })}
          </div>
        </section>

        {/* Features */}
        <section
          id="features"
          aria-labelledby="features-title"
          className="border-y border-outline-variant bg-surface-container-low"
        >
          <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 lg:py-24">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-primary">
                  صُمّم للعناية بالتفاصيل
                </p>
                <h2
                  id="features-title"
                  className="mt-2 text-2xl leading-snug font-bold text-balance sm:text-4xl"
                >
                  مساحة واحدة من التلاوة إلى المقطع النهائي
                </h2>
              </div>
              <p className="max-w-xs text-sm leading-7 text-on-surface-variant">
                أدوات عملية بلا زحام: كل ما تحتاجه لإخراج مقطع قرآني جميل
                ومحترم، وبساطة تتيح لك التركيز على المحتوى.
              </p>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => {
                const Icon = feature.icon
                return (
                  <article
                    key={feature.title}
                    className="rounded-2xl border border-outline-variant bg-card p-6 transition-[border-color,box-shadow] duration-300 hover:border-primary/40 hover:shadow-[0_20px_45px_-35px_rgba(43,39,32,0.55)]"
                  >
                    <span className="mb-4 flex size-10 items-center justify-center rounded-xl bg-primary-container text-primary">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <h3 className="text-base font-semibold">{feature.title}</h3>
                    <p className="mt-2 text-sm leading-7 text-on-surface-variant">
                      {feature.body}
                    </p>
                  </article>
                )
              })}
            </div>
          </div>
        </section>

        {/* Aspect ratios showcase */}
        <section className="mx-auto max-w-6xl px-5 py-16 sm:px-6 lg:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold text-primary">
              مقاسات جاهزة لكل منصة
            </p>
            <h2 className="mt-2 text-2xl leading-snug font-bold sm:text-4xl">
              مقطع واحد… بأبعاد تناسب مكان النشر
            </h2>
            <p className="mt-3 text-sm leading-7 text-on-surface-variant sm:text-base">
              اختر المقاس المناسب قبل التصدير، وتأكد من وضوح الآيات على الخلفية
              من خلال المعاينة المباشرة.
            </p>
          </div>
          <div className="mt-10 grid items-end gap-6 sm:grid-cols-3">
            {ratios.map((ratio) => (
              <figure
                key={ratio.label}
                className="group overflow-hidden rounded-2xl border border-outline-variant bg-card p-3 shadow-[0_22px_50px_-38px_rgba(43,39,32,0.6)]"
              >
                <div
                  className={`relative w-full overflow-hidden rounded-xl bg-video-canvas ${
                    ratio.label.startsWith("عمودي")
                      ? "aspect-[9/16]"
                      : ratio.label.startsWith("مربع")
                        ? "aspect-square"
                        : "aspect-video"
                  }`}
                >
                  <Image
                    src={ratio.image}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 90vw, 30vw"
                    className="object-cover opacity-80 transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-video-canvas/85 via-video-canvas/25 to-video-canvas/20"
                  />
                  <div className="absolute inset-x-3 bottom-4 text-center">
                    <p
                      className="font-[family-name:var(--font-quran)] text-xl leading-[1.9] text-on-video-canvas drop-shadow-sm sm:text-2xl"
                      dir="rtl"
                    >
                      {ratio.verse}
                    </p>
                    <span className="mt-2 inline-block rounded-full border border-on-video-canvas/20 bg-video-canvas/70 px-2.5 py-0.5 text-[11px] text-on-video-canvas/90">
                      {ratio.chip}
                    </span>
                  </div>
                </div>
                <figcaption className="flex items-center justify-between gap-2 px-2 pt-3 pb-1">
                  <span className="text-sm font-semibold">{ratio.label}</span>
                  <span className="text-[11px] text-muted-foreground">
                    {ratio.hint}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* Waiting room highlight */}
        <section className="border-y border-outline-variant bg-surface-container-low">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-semibold text-primary">
                <BookHeart className="size-4" aria-hidden="true" />
                زاد الانتظار
              </p>
              <h2 className="mt-3 text-2xl leading-snug font-bold text-balance sm:text-4xl">
                وقت تجهيز الفيديو… لا يمر هباءً
              </h2>
              <p className="mt-4 text-sm leading-8 text-on-surface-variant sm:text-base">
                أثناء معالجة المقطع في متصفحك، تعرض لك واجهة {SITE_NAME} بطاقات
                مختارة من الأحاديث والأذكار مع شرح مبسط وتخريج ومصدر موثوق، في
                تجربة هادئة تليق بوقت الانتظار.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-on-surface-variant">
                {[
                  "أحاديث صحيحة مختارة مع الشرح والتخريج",
                  "تفسير ميسر للآيات القرآنية",
                  "تصفح سلس دون إبطاء عملية التصدير",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Button
                asChild
                variant="link"
                className="mt-7 h-auto gap-2 p-0 text-sm font-semibold"
              >
                <Link href="/create/recitation">
                  جرّب التجربة الآن
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute -inset-4 rounded-[28px] bg-primary/10 blur-2xl"
              />
              <article className="relative rounded-2xl border border-outline-variant bg-card p-5 shadow-[0_26px_60px_-40px_rgba(43,39,32,0.55)] sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-primary/25 bg-primary-container/70 px-2.5 py-1 text-[11px] font-semibold text-on-primary-container">
                    حديث اليوم
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    زاد الانتظار
                  </span>
                </div>
                <p
                  className="mt-5 font-[family-name:var(--font-quran)] text-2xl leading-[2.1] text-on-surface"
                  dir="rtl"
                >
                  «خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ»
                </p>
                <p className="mt-4 text-sm leading-7 text-on-surface-variant">
                  من أعظم ما يعتني به المسلم تعلّم كتاب الله وتعليمه؛ فخير الناس
                  من جمع بين العلم والعمل وتعليم غيره ما تيسر له من كتاب الله.
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-outline-variant pt-4 text-[11px] text-muted-foreground">
                  <span>رواه البخاري</span>
                  <span>•</span>
                  <span>الدرجة: صحيح</span>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section
          id="faq"
          aria-labelledby="faq-title"
          className="mx-auto max-w-4xl px-5 py-16 sm:px-6 lg:py-24"
        >
          <div className="text-center">
            <p className="text-xs font-semibold text-primary">
              الأسئلة الشائعة
            </p>
            <h2
              id="faq-title"
              className="mt-2 text-2xl leading-snug font-bold sm:text-4xl"
            >
              كل ما تحتاج معرفته قبل أن تبدأ
            </h2>
          </div>
          <div className="mt-10 divide-y divide-outline-variant overflow-hidden rounded-2xl border border-outline-variant bg-card">
            {faqs.map((item, index) => (
              <details key={item.q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-start text-sm font-semibold text-on-surface transition-colors hover:bg-secondary/50 sm:px-6 sm:text-base [&::-webkit-details-marker]:hidden">
                  <span className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary-container text-[10px] font-bold text-primary">
                      {["٠١", "٠٢", "٠٣", "٠٤", "٠٥", "٠٦", "٠٧"][index]}
                    </span>
                    {item.q}
                  </span>
                  <ChevronDown
                    className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="px-5 ps-13 pb-5 text-sm leading-7 text-on-surface-variant sm:px-6 sm:ps-14">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="px-5 pb-16 sm:px-6 lg:pb-24">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-primary/25 bg-primary-container/70 px-6 py-12 text-center sm:px-10 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-primary/20 blur-3xl"
            />
            <p className="relative text-xs font-semibold text-primary">
              جاهز لتجربة هادئة؟
            </p>
            <h2 className="relative mx-auto mt-2 max-w-2xl text-2xl leading-snug font-bold text-balance sm:text-4xl">
              ابدأ الآن وأنشئ أول مقطع تلاوة لك خلال دقائق
            </h2>
            <p className="relative mx-auto mt-3 max-w-xl text-sm leading-7 text-on-surface-variant">
              بدون حساب، بدون تحميل برامج، وبتجربة عربية مصممة بعناية. كل ما
              تحتاجه هو متصفحك.
            </p>
            <div className="relative mt-7 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="xl">
                <Link href="/create/recitation">
                  ابدأ إنشاء فيديو مجانًا
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="xl">
                <Link href="/contact">تواصل معنا</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
    </>
  )
}
