"use client"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { HelpTip } from "@/components/shared/HelpTip"
import Link from "next/link"
import { clearCompletedProgress, useProgressStore } from "@/lib/store/progress"
import { creationFilename } from "@/lib/creation/filename"
import { LOCAL_IMAGE_ID, resolveAsset } from "@/lib/creation/assets"
import { outputResolution, type RecitationData } from "@/lib/creation/types"
import { prepareCompletionSound } from "@/lib/creation/completion-sound"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/ui/switch"
import CompositionPreview from "./CompositionPreview"
import ExportWaitingRoom from "./ExportWaitingRoom"

type Job = { cancel: () => void }
export default function ExportEditor({
  recitation,
}: {
  recitation: RecitationData
}) {
  const video = useProgressStore((s) => s.video),
    text = useProgressStore((s) => s.text)
  const [stage, setStage] = useState(""),
    [fraction, setFraction] = useState<number | null>(null)
  const [error, setError] = useState(""),
    [resultUrl, setResultUrl] = useState("")
  const [busy, setBusy] = useState(false)
  const [notifyReady, setNotifyReady] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [downloaded, setDownloaded] = useState(false)
  const localImage = useProgressStore((s) => s.localImage)
  const tafsir = useProgressStore((s) => s.tafsir)
  const setVideo = useProgressStore((s) => s.setVideo)
  const [completedVideo, setCompletedVideo] = useState<typeof video | null>(
    null
  )
  const toastRef = useRef<string | number | null>(null)
  const jobRef = useRef<Job | null>(null)
  const soundRef = useRef<ReturnType<typeof prepareCompletionSound>>(null)
  const urlRef = useRef<string | null>(null)
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      jobRef.current?.cancel()
      soundRef.current?.dispose()
      if (toastRef.current !== null) toast.dismiss(toastRef.current)
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    }
  }, [])
  useEffect(() => {
    if (!busy && (!resultUrl || downloaded)) return
    const beforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ""
    }
    const onNavigate = (event: MouseEvent) => {
      const target =
        event.target instanceof Element ? event.target.closest("a[href]") : null
      if (
        target &&
        !target.hasAttribute("download") &&
        !window.confirm(
          busy
            ? "التصدير لم يكتمل بعد. هل تريد مغادرة الصفحة؟"
            : "لم تنزّل الفيديو بعد. هل تريد مغادرة الصفحة؟"
        )
      ) {
        event.preventDefault()
        event.stopPropagation()
      }
    }
    window.addEventListener("beforeunload", beforeUnload)
    document.addEventListener("click", onNavigate, true)
    return () => {
      window.removeEventListener("beforeunload", beforeUnload)
      document.removeEventListener("click", onNavigate, true)
    }
  }, [busy, resultUrl, downloaded])
  const enableNotification = async () => {
    if (!("Notification" in window)) {
      toast.info("المتصفح لا يدعم تنبيهات سطح المكتب")
      return
    }
    const permission = await Notification.requestPermission()
    setNotifyReady(permission === "granted")
    if (permission !== "granted")
      toast.info("يمكنك متابعة التقدم هنا في الصفحة")
  }
  const render = async () => {
    if (jobRef.current) return
    soundRef.current?.dispose()
    const sound = soundEnabled ? prepareCompletionSound() : null
    soundRef.current = sound
    let finished = false
    let cancelled = false
    jobRef.current = {
      cancel: () => {
        cancelled = true
      },
    }
    setCompletedVideo(null)
    setDownloaded(false)
    setBusy(true)
    setError("")
    setFraction(null)
    setStage("تجهيز الفيديو")
    const toastId = toast.loading("جارٍ تجهيز الفيديو", {
      description: "تجهيز الفيديو على جهازك",
      duration: Infinity,
    })
    toastRef.current = toastId
    let lastToast = ""
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current)
      urlRef.current = null
      setResultUrl("")
    }
    try {
      const { createRenderJob } =
        await import("@/lib/creation/rendering/render")
      if (!alive.current || cancelled) throw new Error("تم إلغاء التصدير")
      const job = createRenderJob(
        { recitation, video, text, localImage, tafsir },
        (value) => {
          if (alive.current) {
            setStage(value.stage)
            setFraction(value.fraction ?? null)
            const progress =
              value.fraction == null
                ? ""
                : ` • ${Math.floor(value.fraction * 100)}٪`
            const message = value.stage + progress
            if (message !== lastToast) {
              lastToast = message
              toast.loading("جارٍ تجهيز الفيديو", {
                id: toastId,
                description: message,
                duration: Infinity,
              })
            }
          }
        }
      )
      jobRef.current = {
        cancel: () => {
          cancelled = true
          job.cancel()
        },
      }
      const blob = await job.promise
      if (!alive.current) return
      const url = URL.createObjectURL(blob)
      urlRef.current = url
      setResultUrl(url)
      setCompletedVideo(video)
      setFraction(1)
      setStage("اكتمل التصدير")
      finished = true
      sound?.play()
      if (
        notifyReady &&
        "Notification" in window &&
        Notification.permission === "granted" &&
        document.hidden
      ) {
        try {
          new Notification("وِرْد", { body: "الفيديو جاهز للتنزيل" })
        } catch {}
      }
      try {
        clearCompletedProgress()
        toast.success("الفيديو جاهز للتنزيل", {
          id: toastId,
          description: "تم مسح اختيارات المشروع المحفوظة على هذا الجهاز.",
          duration: 5000,
        })
      } catch {
        toast.warning("الفيديو جاهز للتنزيل", {
          id: toastId,
          description: "تعذر مسح البيانات المحفوظة؛ راجع إعدادات المتصفح.",
          duration: 7000,
        })
      }
      toastRef.current = null
    } catch (e) {
      if (alive.current) {
        if (cancelled) {
          setError("")
          setStage("تم إلغاء التصدير")
          toast.dismiss(toastId)
          toastRef.current = null
        } else {
          setError(e instanceof Error ? e.message : "فشل التصدير")
          setStage("")
          toast.error("تعذر تصدير الفيديو", {
            id: toastId,
            description: e instanceof Error ? e.message : "حاول مرة أخرى",
            duration: 7000,
          })
          toastRef.current = null
        }
      }
    } finally {
      if (!finished) sound?.dispose()
      jobRef.current = null
      if (alive.current) setBusy(false)
    }
  }
  const summaryVideo = completedVideo ?? video
  const resolution = outputResolution(
    summaryVideo.ratio,
    summaryVideo.quality ?? "standard"
  )
  const fileName = creationFilename(recitation)
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <section className="space-y-4 rounded-xl border bg-card p-5">
          <h3 className="font-semibold">ملخص التصدير</h3>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt>التلاوة</dt>
              <dd>
                {recitation.chapterName} ({recitation.from}–{recitation.to})
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>الخلفية</dt>
              <dd>
                {summaryVideo.assetId === LOCAL_IMAGE_ID
                  ? "صورتك"
                  : (resolveAsset(summaryVideo.assetId, localImage)?.label ??
                    "غير متاحة")}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>الأبعاد</dt>
              <dd dir="ltr">
                {summaryVideo.ratio} • {resolution.width}×{resolution.height}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>معدل الإطارات</dt>
              <dd>24 fps</dd>
            </div>
            <div className="flex justify-between">
              <dt>حجم الملف والتفاصيل</dt>
              <dd>
                {summaryVideo.compression === "small"
                  ? "حجم أصغر"
                  : summaryVideo.compression === "detail"
                    ? "تفاصيل أكثر"
                    : "متوازن"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>المدة</dt>
              <dd>
                {((recitation.endMs - recitation.startMs) / 1000).toFixed(1)}{" "}
                ثانية
              </dd>
            </div>
          </dl>
        </section>
        <section className="space-y-3 rounded-xl border bg-card p-5">
          <h3 className="font-semibold">التصدير محليًا</h3>
          <p className="text-xs leading-5 text-muted-foreground">
            يُجهّز الفيديو على جهازك. أبقِ الصفحة مفتوحة؛ قد يستغرق التصدير عدة
            دقائق حسب طول المقطع وقدرات الجهاز.
          </p>
          {!busy && !resultUrl && (
            <div className="space-y-2">
              <div className="flex items-center gap-1">
                <p className="text-sm font-medium">دقة الفيديو</p>
                <HelpTip label="دقة الفيديو">
                  الدقة الأعلى أوضح، والدقة الأقل تحتاج موارد أقل غالبًا.
                </HelpTip>
              </div>
              <div
                className="grid grid-cols-1 gap-2 sm:grid-cols-3"
                role="group"
                aria-label="دقة الفيديو"
              >
                {(
                  [
                    ["quick", "خفيفة"],
                    ["balanced", "متوازنة"],
                    ["standard", "أعلى"],
                  ] as const
                ).map(([quality, label]) => {
                  const size = outputResolution(video.ratio, quality)
                  return (
                    <button
                      key={quality}
                      type="button"
                      aria-pressed={(video.quality ?? "standard") === quality}
                      onClick={() => setVideo({ quality })}
                      className="rounded-lg border border-border bg-background px-3 py-2 text-right text-sm transition-colors duration-200 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:border-primary aria-pressed:bg-primary/10"
                    >
                      <span className="block font-medium">{label}</span>
                      <span
                        dir="ltr"
                        className="mt-1 block text-xs text-muted-foreground"
                      >
                        {size.width} × {size.height}
                      </span>
                    </button>
                  )
                })}
              </div>
              <div className="flex items-center gap-1 pt-2">
                <p className="text-sm font-medium">حجم الملف والتفاصيل</p>
                <HelpTip label="حجم الملف والتفاصيل">
                  اختيار تفاصيل أكثر يقلل ضغط الفيديو، فيكون الملف غالبًا أكبر.
                  يختلف الحجم والوقت حسب المقطع والجهاز.
                </HelpTip>
              </div>
              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-label="حجم الملف والتفاصيل"
              >
                {(
                  [
                    ["small", "حجم أصغر"],
                    ["balanced", "متوازن"],
                    ["detail", "تفاصيل أكثر"],
                  ] as const
                ).map(([compression, label]) => (
                  <Button
                    key={compression}
                    type="button"
                    size="sm"
                    aria-pressed={
                      (video.compression ?? "balanced") === compression
                    }
                    variant={
                      (video.compression ?? "balanced") === compression
                        ? "default"
                        : "outline"
                    }
                    onClick={() => setVideo({ compression })}
                  >
                    {label}
                  </Button>
                ))}
              </div>
              <p className="text-xs leading-5 text-muted-foreground">
                مدة التصدير وحجم الملف يعتمدان على طول المقطع وقدرات جهازك.
              </p>
            </div>
          )}
          {!busy && !resultUrl && (
            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border p-3 text-sm">
              <span>صوت عند اكتمال التصدير</span>
              <Switch
                checked={soundEnabled}
                onCheckedChange={setSoundEnabled}
                aria-label="صوت عند اكتمال التصدير"
              />
            </label>
          )}
          {!notifyReady && !busy && !resultUrl && (
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={enableNotification}
            >
              نبّهني عند الانتهاء
            </Button>
          )}
          {notifyReady && busy && (
            <p className="text-xs text-muted-foreground">
              سنرسل تنبيهًا عند الانتهاء إذا انتقلت إلى صفحة أخرى.
            </p>
          )}
          {stage && (
            <p role="status" className="text-sm">
              {stage}
            </p>
          )}
          {fraction !== null && (busy || resultUrl) && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{busy ? "تقدم المرحلة الحالية" : "اكتمل"}</span>
                <span dir="ltr" className="tabular-nums">
                  {Math.floor(fraction * 100)}%
                </span>
              </div>
              <Progress
                aria-label="تقدم المرحلة الحالية"
                className="w-full"
                value={fraction * 100}
              />
            </div>
          )}
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          {busy ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => jobRef.current?.cancel()}
              className="w-full"
            >
              إلغاء التصدير
            </Button>
          ) : !resultUrl ? (
            <Button type="button" onClick={render} className="w-full">
              {error ? "إعادة المحاولة" : "تصدير MP4"}
            </Button>
          ) : null}
        </section>
      </div>
      <div className="min-w-0 space-y-4">
        {resultUrl ? (
          <section className="h-fit space-y-4 rounded-xl border bg-card p-5">
            <div>
              <h3 className="font-semibold">مقطعك جاهز</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                شاهده قبل المشاركة، ثم نزّله على جهازك.
              </p>
            </div>
            <video
              src={resultUrl}
              controls
              playsInline
              className="mx-auto max-h-[480px] w-full rounded-md bg-black"
            />
            <Button asChild className="w-full">
              <a
                href={resultUrl}
                download={fileName}
                onClick={() => setDownloaded(true)}
              >
                تنزيل الفيديو
              </a>
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link href="/create/recitation">إنشاء مقطع جديد</Link>
            </Button>
          </section>
        ) : !busy ? (
          <CompositionPreview recitation={recitation} />
        ) : null}
        {(busy || resultUrl) && (
          <ExportWaitingRoom
            recitation={recitation}
            completed={Boolean(resultUrl)}
          />
        )}
      </div>
    </div>
  )
}
