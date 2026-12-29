"use client"

import { useState } from "react"
import { BookOpen, Eye, RotateCcw, Sparkles, BookHeart } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { RecitationData } from "@/lib/creation/types"
import CompositionPreview from "./CompositionPreview"
import WaitingTopic from "./WaitingTopic"

const remembrances = [
  "سُبْحَانَ اللَّهِ",
  "الْحَمْدُ لِلَّهِ",
  "اللَّهُ أَكْبَرُ",
  "لَا إِلَٰهَ إِلَّا اللَّهُ",
  "أَسْتَغْفِرُ اللَّهَ",
] as const
type View = "topic" | "tasbeeh" | "surah" | "preview"

export default function ExportWaitingRoom({
  recitation,
  completed = false,
}: {
  recitation: RecitationData
  completed?: boolean
}) {
  const [view, setView] = useState<View>("topic")
  const [dhikr, setDhikr] = useState<(typeof remembrances)[number]>(
    remembrances[0]
  )
  const [counts, setCounts] = useState<Record<string, number>>({})
  const count = counts[dhikr] ?? 0
  const info = recitation.chapterInfo
  const place = info?.revelationPlace?.toLowerCase()
  const placeLabel =
    place === "makkah" || place === "meccan"
      ? "مكية"
      : place === "madinah" || place === "medinan"
        ? "مدنية"
        : null

  return (
    <section
      aria-label="أثناء تجهيز الفيديو"
      className="h-fit space-y-5 rounded-xl border bg-card p-5 sm:p-6"
    >
      <div className="space-y-1">
        <p className="text-xs font-medium text-primary">مساحة هادئة</p>
        <h3 className="text-lg font-semibold">
          {completed ? "مساحتك الهادئة" : "إلى أن يجهز مقطعك"}
        </h3>
        <p className="text-sm leading-6 text-muted-foreground">
          {completed
            ? "مقطعك جاهز، ويمكنك متابعة القراءة."
            : "خذ لحظة لك، والتصدير مستمر في نفس الصفحة."}
        </p>
      </div>
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="أنشطة أثناء الانتظار"
      >
        {(
          [
            ["topic", "زاد الانتظار", BookHeart],
            ["tasbeeh", "المسبحة", Sparkles],
            ["surah", "عن السورة", BookOpen],
            ["preview", "معاينة المقطع", Eye],
          ] as const
        ).map(([key, label, Icon]) => (
          <Button
            key={key}
            type="button"
            size="sm"
            variant={view === key ? "default" : "outline"}
            aria-pressed={view === key}
            onClick={() => setView(key)}
          >
            <Icon aria-hidden="true" className="size-4" />
            {label}
          </Button>
        ))}
      </div>
      <div className="wird-panel" hidden={view !== "topic"}>
        <WaitingTopic />
      </div>
      {view === "tasbeeh" && (
        <div className="wird-panel space-y-5 rounded-lg bg-secondary/60 px-4 py-6 text-center sm:px-6">
          <div
            className="flex flex-wrap justify-center gap-2"
            role="group"
            aria-label="اختر الذكر"
          >
            {remembrances.map((item) => (
              <Button
                key={item}
                type="button"
                size="sm"
                variant={dhikr === item ? "secondary" : "ghost"}
                aria-pressed={dhikr === item}
                onClick={() => setDhikr(item)}
                className="h-auto px-3 py-2 font-normal whitespace-normal transition-colors duration-200 motion-reduce:transition-none"
              >
                {item}
              </Button>
            ))}
          </div>
          <button
            type="button"
            aria-label={`${dhikr}، العدد ${count}، اضغط للتسبيح`}
            onClick={() =>
              setCounts((previous) => ({
                ...previous,
                [dhikr]: (previous[dhikr] ?? 0) + 1,
              }))
            }
            className="group relative mx-auto flex size-40 touch-manipulation flex-col items-center justify-center gap-2 rounded-full border border-primary/30 bg-card text-primary shadow-sm transition-[transform,background-color,border-color] duration-200 ease-out select-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring active:scale-[0.96] active:border-primary/60 motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full opacity-0 shadow-[0_0_28px_6px] shadow-primary/25 transition-opacity duration-250 ease-out group-active:opacity-100 motion-reduce:transition-none"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-2 rounded-full border border-primary/10 transition-[transform,opacity] duration-250 ease-out group-active:scale-95 group-active:opacity-60 motion-reduce:transition-none motion-reduce:group-active:scale-100"
            />
            <span
              dir="ltr"
              className="text-[2.75rem] leading-none font-medium tabular-nums transition-transform duration-200 ease-out group-active:scale-95 motion-reduce:transition-none motion-reduce:group-active:scale-100"
              style={{ fontFamily: '"IBM Plex Sans Arabic", sans-serif' }}
            >
              {new Intl.NumberFormat("ar-EG").format(count)}
            </span>
            <span className="text-xs">اضغط للتسبيح</span>
          </button>
          <div className="flex items-center justify-center gap-3">
            <span className="text-xs text-muted-foreground">
              العدد محفوظ طوال الانتظار
            </span>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() =>
                setCounts((previous) => ({ ...previous, [dhikr]: 0 }))
              }
              disabled={count === 0}
            >
              <RotateCcw aria-hidden="true" className="size-3.5" /> تصفير
            </Button>
          </div>
        </div>
      )}
      {view === "surah" && (
        <div className="wird-panel space-y-5 rounded-lg bg-secondary/60 p-5">
          <div>
            <p className="text-xs text-muted-foreground">السورة المختارة</p>
            <p
              className="mt-2 text-2xl"
              style={{ fontFamily: '"Amiri Quran", serif' }}
            >
              سُورَة {recitation.chapterName}
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-muted-foreground">ترتيب السورة</dt>
              <dd className="mt-1 font-semibold">
                {new Intl.NumberFormat("ar-EG").format(recitation.chapterId)}
              </dd>
            </div>
            {info?.versesCount != null && (
              <div>
                <dt className="text-muted-foreground">عدد الآيات</dt>
                <dd className="mt-1 font-semibold">
                  {new Intl.NumberFormat("ar-EG").format(info.versesCount)}
                </dd>
              </div>
            )}
            {placeLabel && (
              <div>
                <dt className="text-muted-foreground">مكان النزول</dt>
                <dd className="mt-1 font-semibold">{placeLabel}</dd>
              </div>
            )}
            {info?.revelationOrder != null && info.revelationOrder > 0 && (
              <div>
                <dt className="text-muted-foreground">ترتيب النزول</dt>
                <dd className="mt-1 font-semibold">
                  {new Intl.NumberFormat("ar-EG").format(info.revelationOrder)}
                </dd>
              </div>
            )}
          </dl>
          <p className="text-xs leading-5 text-muted-foreground">
            المعلومات من بيانات القرآن المتاحة في وِرد عبر Quran Foundation.
          </p>
        </div>
      )}
      {view === "preview" && completed && (
        <p className="wird-panel rounded-lg bg-secondary/60 p-5 text-sm text-muted-foreground">
          الفيديو النهائي جاهز للمعاينة بالأعلى.
        </p>
      )}
      {view === "preview" && !completed && (
        <div className="wird-panel">
          <CompositionPreview recitation={recitation} />
        </div>
      )}
    </section>
  )
}
