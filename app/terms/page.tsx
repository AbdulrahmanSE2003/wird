import type { Metadata } from "next"
import Link from "next/link"
import { FileText } from "lucide-react"
import { PageHero } from "@/components/site/page-hero"
import { pageMetadata } from "@/lib/seo"
import { getPublicSiteSettings } from "@/lib/settings/queries"

export const metadata: Metadata = pageMetadata({
  title: "شروط الاستخدام",
  description:
    "شروط استخدام منصة وِرْد لإنشاء مقاطع التلاوة القرآنية: الاستخدام المقبول، الملكية، المسؤولية، وحدود الخدمة.",
  path: "/terms",
})

const items = [
  {
    title: "الاستخدام المقبول",
    body: "تُستخدم المنصة لإنشاء مقاطع تلاوة قرآنية محترمة ومشاركتها بشكل لائق. يُمنع توظيفها في أي محتوى مسيء أو مضلل أو مخالف للأنظمة، كما يُمنع العبث بالخدمة أو محاولة تعطيلها.",
  },
  {
    title: "ملكية التلاوات والوسائط",
    body: "تبقى حقوق التسجيلات الصوتية ومواد مكتبة الخلفيات ونصوص التفسير محفوظة لأصحابها ومرخّصيها. يُسمح باستخدامها ضمن المقاطع المنشأة عبر المنصة، دون إعادة بيعها أو توزيعها منفصلة أو نسبتها لغير أصحابها.",
  },
  {
    title: "مصادر بيانات القرآن الكريم",
    body: "تُعرض نصوص الآيات والتلاوات والتفسير عبر خدمات Quran Foundation دون تعديل على نص المصحف. يتحمل المستخدم مسؤولية التحقق من دقة الآيات ومراجعتها قبل النشر.",
  },
  {
    title: "مسؤولية المشاركة والمراجعة",
    body: "يتحمل المستخدم مسؤولية مراجعة المقطع النهائي والتأكد من دقة الآيات وسلامة النص وملاءمته قبل نشره على المنصات الاجتماعية. المنصة أداة إنتاج ولا تتحمل مسؤولية المحتوى المنشور بواسطتها.",
  },
  {
    title: "المحتوى الذي تنشئه",
    body: "أنت المسؤول عن أي صورة خاصة ترفعها أو نص تضيفه. لا يجوز رفع مواد لا تملك حق استخدامها أو تحتوي على محتوى مخالف أو مسيء.",
  },
  {
    title: "حدود الخدمة وتوفرها",
    body: "تُقدَّم المنصة «كما هي» وبحد أقصى ١٥٠ ثانية للمقطع. قد تختلف سرعة التصدير أو تتأثر جودة التجربة حسب المتصفح وقدرات الجهاز، وقد تتوقف بعض الميزات مؤقتًا لأعمال الصيانة أو التحديث.",
  },
  {
    title: "التحديثات والتواصل",
    body: "قد نحدّث هذه الشروط من وقت لآخر، ويُعد استمرارك في استخدام المنصة بعد التحديث موافقة على النسخة المحدّثة. لأي استفسار يمكنك التواصل معنا عبر صفحة التواصل.",
  },
]

export default async function TermsPage() {
  const settings = await getPublicSiteSettings()
  return (
    <>
      <main id="main-content" className="flex-1">
        <PageHero
          eyebrow="ضوابط الاستخدام"
          title="شروط الاستخدام"
          description="باستخدامك لمنصة وِرْد، فإنك توافق على الضوابط التالية التي تحمي المستخدمين وأصحاب الحقوق وتضمن تجربة محترمة."
        />
        <div className="mx-auto max-w-4xl px-5 py-14 sm:px-8 lg:py-20">
          <div className="mb-8 flex items-start gap-3 rounded-2xl border border-outline-variant bg-surface-container-low p-4 text-sm leading-7 text-on-surface-variant">
            <FileText
              className="mt-0.5 size-5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <p>
              آخر تحديث لهذه الشروط يرافق إطلاق النسخة الحالية من المنصة. ننصح
              بمراجعتها دوريًا.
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
            <p className="mt-8 text-sm leading-7 text-on-surface-variant">
              لأي استفسار حول هذه الشروط تواصل معنا عبر{" "}
              <Link
                href="/contact"
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                صفحة التواصل
              </Link>{" "}
              أو البريد{" "}
              <a
                href={`mailto:${settings.contactEmail}`}
                className="font-semibold text-primary underline-offset-4 hover:underline"
                dir="ltr"
              >
                {settings.contactEmail}
              </a>
              .
            </p>
          ) : null}
        </div>
      </main>
    </>
  )
}
