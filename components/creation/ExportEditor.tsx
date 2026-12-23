"use client"
import { useEffect, useRef, useState } from "react"
import { useProgressStore } from "@/lib/store/progress"
import { getAsset } from "@/lib/creation/assets"
import { RESOLUTIONS, type RecitationData } from "@/lib/creation/types"
import CompositionPreview from "./CompositionPreview"

type Job = { cancel: () => void }
export default function ExportEditor({ recitation }: { recitation: RecitationData }) {
  const video = useProgressStore((s) => s.video), text = useProgressStore((s) => s.text)
  const [stage, setStage] = useState(""), [fraction, setFraction] = useState<number | null>(null)
  const [error, setError] = useState(""), [resultUrl, setResultUrl] = useState("")
  const [busy, setBusy] = useState(false)
  const jobRef = useRef<Job | null>(null)
  const urlRef = useRef<string | null>(null)
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false; jobRef.current?.cancel(); if (urlRef.current) URL.revokeObjectURL(urlRef.current) } }, [])
  const render = async () => {
    if (jobRef.current) return
    let cancelled = false
    jobRef.current = { cancel: () => { cancelled = true } }
    setBusy(true); setError(""); setFraction(null); setStage("تهيئة التصدير")
    if (urlRef.current) { URL.revokeObjectURL(urlRef.current); urlRef.current = null; setResultUrl("") }
    try {
      const { createRenderJob } = await import("@/lib/creation/rendering/render")
      if (!alive.current || cancelled) throw new Error("تم إلغاء التصدير")
      const job = createRenderJob({ recitation, video, text }, (value) => { if (alive.current) { setStage(value.stage); setFraction(value.fraction ?? null) } })
      jobRef.current = { cancel: () => { cancelled = true; job.cancel() } }
      const blob = await job.promise
      if (!alive.current) return
      const url = URL.createObjectURL(blob); urlRef.current = url; setResultUrl(url); setStage("اكتمل التصدير")
    } catch (e) { if (alive.current) { if (cancelled) { setError(""); setStage("تم إلغاء التصدير") } else { setError(e instanceof Error ? e.message : "فشل التصدير"); setStage("") } } }
    finally { jobRef.current = null; if (alive.current) setBusy(false) }
  }
  const resolution = RESOLUTIONS[video.ratio] ?? RESOLUTIONS["9:16"]
  return <div className="grid gap-5 lg:grid-cols-2"><div className="space-y-4"><section className="space-y-4 rounded-xl border bg-card p-5"><h3 className="font-semibold">ملخص التصدير</h3><dl className="space-y-2 text-sm"><div className="flex justify-between"><dt>التلاوة</dt><dd>{recitation.chapterName} ({recitation.from}–{recitation.to})</dd></div><div className="flex justify-between"><dt>الخلفية</dt><dd>{getAsset(video.assetId)?.label ?? "غير متاحة"}</dd></div><div className="flex justify-between"><dt>الأبعاد</dt><dd dir="ltr">{video.ratio} • {resolution.width}×{resolution.height}</dd></div><div className="flex justify-between"><dt>معدل الإطارات</dt><dd>24 fps</dd></div><div className="flex justify-between"><dt>المدة</dt><dd>{((recitation.endMs - recitation.startMs) / 1000).toFixed(1)} ثانية</dd></div></dl></section><section className="space-y-3 rounded-xl border bg-card p-5"><h3 className="font-semibold">التصدير محليًا</h3><p className="text-xs leading-5 text-muted-foreground">يُجهّز الفيديو على جهازك؛ قد تستغرق العملية عدة دقائق.</p>{stage && <p role="status" className="text-sm">{stage}</p>}{fraction !== null && busy && <progress className="w-full" max={1} value={fraction} />}{error && <p role="alert" className="text-sm text-destructive">{error}</p>}{busy ? <button type="button" onClick={() => jobRef.current?.cancel()} className="w-full rounded-md border px-4 py-3 text-sm">إلغاء التصدير</button> : <button type="button" onClick={render} className="w-full rounded-md bg-primary px-4 py-3 text-sm text-primary-foreground">{error ? "إعادة المحاولة" : "تصدير MP4"}</button>}{resultUrl && <><video src={resultUrl} controls className="w-full rounded-md" /><a href={resultUrl} download={`wird-surah-${recitation.chapterId}.mp4`} className="block rounded-md border p-3 text-center text-sm">تنزيل الفيديو</a></>}</section></div><CompositionPreview recitation={recitation} /></div>
}
