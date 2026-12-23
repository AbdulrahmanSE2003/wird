"use client"

import { useEffect, useRef, useState } from "react"
import { Pause, Play } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"

export type AudioPreviewPlayerClientProps = {
  audioUrl: string | null
  chapterName: string
  from: number
  to: number
  startMs: number | null
  endMs: number | null
  loading?: boolean
}

function formatTime(seconds: number) {
  const safe = Math.max(0, Math.floor(seconds))
  return `${String(Math.floor(safe / 60)).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}`
}

export function AudioPreviewPlayerClient({ audioUrl, chapterName, from, to, startMs, endMs, loading = false }: AudioPreviewPlayerClientProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const activeRef = useRef(true)
  const [isPlaying, setIsPlaying] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [buffering, setBuffering] = useState(false)
  const valid = Boolean(!loading && audioUrl && startMs !== null && endMs !== null && endMs > startMs)
  const start = (startMs ?? 0) / 1000
  const end = (endMs ?? 0) / 1000
  const duration = Math.max(0, end - start)

  const clearTimer = () => {
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = null
  }

  useEffect(() => {
    activeRef.current = true
    const audio = audioRef.current
    return () => {
      activeRef.current = false
      clearTimer()
      audio?.pause()
    }
  }, [])

  const stopAtEnd = () => {
    const audio = audioRef.current
    if (!audio) return
    clearTimer()
    audio.pause()
    audio.currentTime = end
    setElapsed(duration)
  }

  const togglePlay = async () => {
    const audio = audioRef.current
    if (!audio || !valid) return
    if (!audio.paused) {
      audio.pause()
      return
    }
    try {
      setBuffering(true)
      if (audio.currentTime < start || audio.currentTime >= end - 0.01) {
        audio.currentTime = start
        setElapsed(0)
      }
      await audio.play()
    } catch {
      setBuffering(false)
      if (activeRef.current) toast.error("تعذر تشغيل التلاوة. حاول مرة أخرى.", { id: "audio-preview-error" })
    }
  }

  return (
    <div className="flex items-center gap-4 rounded-md border bg-secondary p-4">
      <audio
        ref={audioRef}
        src={audioUrl ?? undefined}
        preload="none"
        onPlaying={(event) => {
          setBuffering(false)
          setIsPlaying(true)
          clearTimer()
          timerRef.current = setTimeout(stopAtEnd, Math.max(0, (end - event.currentTarget.currentTime) * 1000))
        }}
        onWaiting={() => { clearTimer(); setBuffering(true) }}
        onPause={() => { clearTimer(); setBuffering(false); setIsPlaying(false) }}
        onTimeUpdate={(event) => {
          const current = event.currentTarget.currentTime
          if (current >= end) stopAtEnd()
          else setElapsed(Math.max(0, current - start))
        }}
        onEnded={stopAtEnd}
        onError={() => {
          clearTimer()
          setBuffering(false)
          setIsPlaying(false)
          toast.error("تعذر تحميل صوت التلاوة. حاول مرة أخرى.", { id: "audio-preview-error" })
        }}
      />
      <Button type="button" size="icon" disabled={!valid} onClick={togglePlay} aria-label={isPlaying ? "إيقاف المعاينة مؤقتًا" : "تشغيل معاينة التلاوة"}>
        {isPlaying ? <Pause className="h-5 w-5" aria-hidden="true" /> : <Play className="h-5 w-5" aria-hidden="true" />}
      </Button>
      <div className="min-w-0 flex-1 space-y-2">
        <p className="text-sm font-medium">معاينة التلاوة{valid ? ` — ${chapterName} (${from}–${to})` : ""}</p>
        {loading || buffering ? <p role="status" className="text-xs text-muted-foreground">جارٍ تحميل التلاوة...</p> : valid ? (
          <div className="flex items-center gap-3" dir="ltr">
            <span className="text-xs tabular-nums">{formatTime(elapsed >= duration ? Math.ceil(duration) : elapsed)} / {formatTime(Math.ceil(duration))}</span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-accent" aria-hidden="true">
              <div className="h-full bg-primary" style={{ width: `${Math.min(100, (elapsed / duration) * 100)}%` }} />
            </div>
          </div>
        ) : <p className="text-xs text-muted-foreground">اختر تلاوة متاحة ضمن المدة المسموحة للمعاينة.</p>}
      </div>
    </div>
  )
}
