import Link from "next/link"

export function Footer() {
  return (
    <footer className="border-t border-outline-variant bg-surface">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-6">
        <span className="text-[12px] leading-[18px] text-on-surface-variant">
          وِرْد — أداة مستقلة لإنشاء مقاطع القرآن الكريم
        </span>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link
            href="/about"
            className="text-[12px] leading-[18px] text-on-surface-variant transition-colors duration-150 hover:text-on-surface"
          >
            عن المنصة
          </Link>
          <Link
            href="/guide"
            className="text-[12px] leading-[18px] text-on-surface-variant hover:text-on-surface"
          >
            دليل الاستخدام
          </Link>
          <Link
            href="/privacy"
            className="text-[12px] leading-[18px] text-on-surface-variant transition-colors duration-150 hover:text-on-surface"
          >
            الخصوصية
          </Link>
          <Link
            href="/terms"
            className="text-[12px] leading-[18px] text-on-surface-variant transition-colors duration-150 hover:text-on-surface"
          >
            شروط الاستخدام
          </Link>
          <span className="text-[12px] leading-[18px] text-on-surface-variant">
            يعمل محلياً على متصفحك • مجاني بالكامل
          </span>
        </div>
      </div>
    </footer>
  )
}
