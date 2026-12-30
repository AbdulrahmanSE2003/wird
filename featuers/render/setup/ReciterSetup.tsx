import { Suspense } from "react"
import { Separator } from "@/components/ui/separator"
import { AlertToast } from "@/components/shared/alert-toast"
import { formatNumber } from "@/lib/format"
import MenuSkeleton from "@/components/shared/MenuSkeleton"
import { getChapters, getReciters, getVerseTimings } from "@/lib/quran/server-queries"
import { resolveWithFallback } from "@/lib/quran/resolve-with-fallback"
import { SetupNavigation, SetupRetry, SetupSection } from "./SetupNavigation"
import { ReciterSelect } from "./ReciterSelect"
import { SurahSelect } from "./SurahSelect"
import { VerseSelect } from "./VerseSelect"

type ReciterSetupProps = {
  reciterId: string | null
  chapterId: string | null
}

export async function ReciterSetup({
  reciterId,
  chapterId,
}: ReciterSetupProps) {
  const [{ data: reciters, error: recitersError }, { data: chapters, error: chaptersError }] = await Promise.all([
    resolveWithFallback(() => getReciters(), []),
    resolveWithFallback(() => reciterId ? getChapters({ reciterId }) : Promise.resolve([]), []),
  ])

  if (recitersError)
    console.warn("ReciterSetup load reciters failed", recitersError)
  if (chaptersError)
    console.warn("ReciterSetup load chapters failed", chaptersError)

  const chapterList = chapters ?? []
  const selectedChapter = chapterId
    ? (chapterList.find((c) => String(c.id) === String(chapterId)) ?? null)
    : null
  const { data: timings, error: timingsError } =
    await resolveWithFallback(async () => {
      if (!reciterId || !selectedChapter) return []
      return getVerseTimings(Number(reciterId), Number(chapterId), selectedChapter.versesCount)
    }, [])

  return (
    <SetupNavigation><div className="h-fit min-h-96 space-y-4 rounded-lg border bg-popover p-5">
      {/* header */}
      <div className="flex-between">
        <div className="flex-col">
          <span className="text-lg font-semibold">اختر التلاوة</span>
          <p className="paragraph">
            الخطوة {formatNumber(1)} من {formatNumber(4)} — القارئ والسورة
            والآيات
          </p>
        </div>
      </div>

      <Separator className="h-4" />

      {recitersError || chaptersError ? (
        <>
          <AlertToast
            message="تعذر تحميل بيانات التلاوات. تحقق من اتصال الإنترنت وأعد تحميل الصفحة."
            variant="error"
          />
          <div className="rounded border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
            تعذر تحميل البيانات. تحقق من اتصال الإنترنت وأعد تحميل الصفحة.
            <SetupRetry />
          </div>
        </>
      ) : null}

      {!recitersError && (
        <SetupSection section="reciter">
        <Suspense fallback={<MenuSkeleton label="القارئ" />}>
          <ReciterSelect
            reciters={reciters ?? []}
            selectedReciterId={reciterId ?? undefined}
          />
        </Suspense>
        </SetupSection>
      )}

      {!recitersError && !chaptersError && (
        <SetupSection section="chapter">
        <Suspense fallback={<MenuSkeleton label="السورة" />}>
          <SurahSelect
            reciterId={reciterId ?? undefined}
            chapters={chapterList}
            selectedChapterId={chapterId ?? undefined}
          />
        </Suspense>
        </SetupSection>
      )}

        <VerseSelect
          key={`${reciterId}-${chapterId}`}
          reciterId={reciterId}
          chapterId={chapterId}
          versesCount={selectedChapter?.versesCount ?? null}
          timings={timings ?? []}
          timingsError={Boolean(timingsError)}
          audioUrl={
            selectedChapter &&
            "audioUrl" in selectedChapter &&
            typeof selectedChapter.audioUrl === "string"
              ? selectedChapter.audioUrl
              : null
          }
          chapterName={selectedChapter?.nameArabic ?? "السورة"}
        />
    </div></SetupNavigation>
  )
}

export default ReciterSetup
