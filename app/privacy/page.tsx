import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "الخصوصية — وِرْد",
  description:
    "سياسة الخصوصية في وِرْد: لا حسابات، لا سجل مشاريع على الخادم، والمعالجة تتم على جهازك.",
}

const items = [
  {
    title: "حفظ مؤقت لتقدمك",
    body: "تُحفظ اختيارات مشروعك مؤقتًا في متصفحك لتتمكن من متابعة العمل، وتُمسح بعد اكتمال التصدير. يمكنك أيضًا مسح بيانات الموقع من إعدادات متصفحك.",
  },
  {
    title: "لا يتطلب حساباً أو تسجيلاً",
    body: "لا توجد حسابات مستخدمين أو ملفات شخصية أو تسجيل دخول لاستخدام المنصة.",
  },
  {
    title: "لا يتم حفظ سجل مشاريع على الخادم",
    body: "لا تحتفظ المنصة بسجل للمقاطع التي أنشأتها أو تاريخ مشاريعك على خوادمها.",
  },
  {
    title: "المعالجة والتصدير على جهازك",
    body: "يتم تجهيز الفيديو المختار وتصديره محلياً داخل متصفحك على جهازك، بينما تُجلب ملفات التلاوات ومكتبة الخلفيات (الفيديوهات والصور) من المنصة عند اختيارك لها.",
  },
]

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface text-on-surface">
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-10 sm:py-12">
        <div className="flex flex-col gap-2">
          <p className="text-[12px] leading-4 font-medium text-on-surface-variant sm:hidden">
            الخصوصية
          </p>
          <h1 className="text-[28px] leading-[38px] font-semibold text-on-surface sm:text-[32px] sm:leading-[42px]">
            الخصوصية
          </h1>
          <p className="max-w-[42rem] text-[16px] leading-[26px] text-pretty text-on-surface-variant">
            نحرص على توضيح آلية عمل وِرْد بشفافية تامة:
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
