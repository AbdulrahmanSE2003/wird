import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { getReciters } from "@/lib/api/quran"
import { Play } from "lucide-react"
import { ReciterSelect } from "./ReciterSelect"
import { SurahSelect } from "./SurahSelect"

type ReciterSetupProps = {
  reciterId: string | null
  chapterId: string | null
}

export async function ReciterSetup({
  reciterId,
  chapterId,
}: ReciterSetupProps) {
  let reciters: Awaited<ReturnType<typeof getReciters>> = []
  let error: string | null = null

  try {
    reciters = await getReciters()
  } catch (err) {
    error = err instanceof Error ? err.message : "Failed to load reciters"
  }

  return (
    <div className={`h-fit space-y-4 rounded-lg border bg-popover p-5`}>
      {/* header */}
      <div className={`flex-between`}>
        <div className={`flex-col`}>
          <span className={`text-lg font-semibold`}>اختار التلاوة</span>
          <p className={`paragraph`}>الخطوة 1 من 4 القارئ والسورة والآيات</p>
        </div>

        <span
          className={`rounded-md bg-primary/50 p-2 px-4 text-xs font-medium text-background tabular-nums`}
        >
          00:42 / 01:00
        </span>
      </div>

      {/* separator */}
      <Separator className={`h-4`} />

      {/* error state */}
      {error && (
        <div
          className={`rounded border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive`}
        >
          {error}
        </div>
      )}

      {/* reciter selector */}
      {reciters.length > 0 ? (
        <div className={`flex flex-col gap-1.5`}>
          <ReciterSelect reciters={reciters} />
        </div>
      ) : (
        <div
          className={`flex flex-col items-center justify-center gap-1.5 py-4`}
        >
          <span className={`text-xs text-muted-foreground`}>
            لا يوجد قراء متاحون حالياً
          </span>
        </div>
      )}

      <SurahSelect reciterId={reciterId ?? ""} />

      <div className="flex flex-col gap-1.5">
        <div className="flex flex-col gap-1.5">
          <Label>من الآية</Label>
          <Input defaultValue={1} disabled />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>إلى الآية</Label>
          <Input defaultValue={4} disabled />
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 rounded-md border bg-secondary p-4">
        <Button
          type="button"
          size="icon"
          aria-label={"تشغيل التلاوة"}
          className="h-10 w-10 shrink-0 rounded-full"
        >
          <Play className="h-5 w-5 fill-current" aria-hidden="true" />
        </Button>

        <div className="flex flex-1 flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium">
              سورة الرحمن (١–٤) • ٤٢ ثانية
            </span>
            <span className="text-xs font-medium text-muted-foreground">
              00:14 / 00:42
            </span>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-accent">
            <div className="h-full w-3/4 bg-accent bg-primary transition-all duration-300" />
          </div>
        </div>
      </div>
    </div>
  )
}

export default ReciterSetup
