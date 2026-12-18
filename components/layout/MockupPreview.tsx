import { Volume2 } from "lucide-react"
import Image from "next/image"

const MockupPreview = () => {
  return (
    <div className="flex justify-center lg:col-span-5 lg:justify-end">
      <div className="relative flex aspect-[9/16] w-[290px] flex-col justify-between overflow-hidden rounded-[16px] border border-outline-variant bg-video-canvas p-5 shadow-[0_16px_40px_-12px_rgba(41,43,37,0.18)]">
        <Image
          src="/images/landing-preview.png"
          alt="معاينة فيديو تلاوة قرآنية بخلفية بستان زيتون هادئ"
          fill
          priority
          className="object-cover"
          sizes="290px"
        />
        <div
          className="absolute inset-0 bg-video-canvas/65"
          aria-hidden="true"
        />

        {/* Top tags */}
        <div className="relative z-10 flex items-center justify-between text-on-video-canvas">
          <span className="rounded border border-on-video-canvas/20 bg-video-canvas/85 px-2.5 py-1 text-[12px] leading-4 font-medium">
            مشاري العفاسي
          </span>
          <span className="rounded bg-video-canvas/85 px-2 py-0.5 font-[family-name:ui-monospace,SFMono-Regular,Menlo,monospace] text-[12px] leading-4 tabular-nums">
            00:38
          </span>
        </div>

        {/* Verse */}
        <div className="relative z-10 flex flex-col gap-3 px-2 text-center">
          <p
            className="font-[family-name:var(--font-quran)] text-[28px] leading-[52px] text-on-video-canvas"
            style={{
              fontFamily: "var(--font-quran), 'Amiri Quran', serif",
            }}
          >
            الرَّحْمَٰنُ ۝ عَلَّمَ الْقُرْآنَ ۝ خَلَقَ الْإِنسَانَ ۝ عَلَّمَهُ الْبَيَانَ
          </p>
          <span className="text-[12px] leading-4 font-medium text-on-video-canvas/90">
            سورة الرحمن • الآيات ١–٤
          </span>
        </div>

        {/* Bottom */}
        <div className="relative z-10 flex flex-col gap-2">
          <div className="flex items-center justify-between text-on-video-canvas/85">
            <span className="text-[12px] leading-4 font-medium">وِرْد</span>
            <Volume2 className="size-[18px]" aria-hidden="true" />
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-on-video-canvas/25">
            <div className="h-full w-3/5 bg-on-video-canvas" />
          </div>
        </div>
      </div>
    </div>
  )
}

export default MockupPreview
