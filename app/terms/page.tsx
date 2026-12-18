import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "شروط الاستخدام — وِرْد",
  description:
    "شروط استخدام منصة وِرْد لإنشاء مقاطع التلاوة القرآنية: الاستخدام المقبول، الملكية، المسؤولية، وحدود الخدمة.",
}

const items = [
  {
    title: "الاستخدام المقبول",
    body: "تُستخدم المنصة لإنشاء مقاطع تلاوة قرآنية محترمة ومشاركتها بشكل لائق، ويُمنع توظيفها في أي محتوى مسيء أو مضلل.",
  },
  {
    title: "ملكية التلاوات والوسائط",
    body: "تبقى حقوق التسجيلات الصوتية ومواد مكتبة الخلفيات محفوظة لأصحابها ومرخّصيها، ويُسمح باستخدامها ضمن المقاطع المنشأة عبر المنصة.",
  },
  {
    title: "مسؤولية المشاركة",
    body: "يتحمل المستخدم مسؤولية مراجعة المقطع النهائي والتأكد من دقة الآيات وملاءمته قبل نشره على المنصات الاجتماعية.",
  },
  {
    title: "حدود الخدمة وتوفرها",
    body: "تُقدَّم المنصة كما هي بحد أقصى ٦٠ ثانية للمقطع، وقد تختلف سرعة التصدير أو توفره حسب قدرات المتصفح والجهاز.",
  },
]

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface text-on-surface">

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-10 sm:py-12">
        <div className="flex flex-col gap-2">
          <p className="text-[12px] leading-4 font-medium text-on-surface-variant sm:hidden">
            شروط الاستخدام
          </p>
          <h1 className="text-[28px] leading-[38px] font-semibold text-on-surface sm:text-[32px] sm:leading-[42px]">
            شروط الاستخدام
          </h1>
          <p className="max-w-[42rem] text-[16px] leading-[26px] text-pretty text-on-surface-variant">
            باستخدامك لمنصة وِرْد، فإنك توافق على الضوابط التالية:
          </p>
        </div>

        <div className="divide-y divide-outline-variant overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest">
          {items.map((item) => (
            <section
              key={item.title}
              className="flex flex-col gap-1.5 p-5 sm:p-6"
            >
              <h2 className="text-[16px] leading-6 font-semibold text-on-surface">
                {item.title}
              </h2>
              <p className="text-[14px] leading-[22px] text-on-surface-variant">
                {item.body}
              </p>
            </section>
          ))}
        </div>
      </main>

    </div>
  )
}
