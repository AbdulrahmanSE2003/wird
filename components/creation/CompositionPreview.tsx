"use client"

import { useEffect, useRef, useState } from "react"
import { Pause, Play } from "lucide-react"
import Image from "next/image"
import { useProgressStore } from "@/lib/store/progress"
import { getAsset } from "@/lib/creation/assets"
import { drawOverlay } from "@/lib/creation/overlay"
import { type RecitationData, RESOLUTIONS } from "@/lib/creation/types"

const format = (time: number) =>
  `${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, "0")}`
export default function CompositionPreview({
  recitation,
}: {
  recitation: RecitationData
}) {
  const video = useProgressStore((state) => state.video)
  const text = useProgressStore((state) => state.text)
  const asset = getAsset(video.assetId)
  const audioRef = useRef<HTMLAudioElement>(null)
  const bgRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [error, setError] = useState("")
  const duration = (recitation.endMs - recitation.startMs) / 1000
  const { width, height } = RESOLUTIONS[video.ratio] ?? RESOLUTIONS["9:16"]
  const verse = recitation.verses.find(
    (item) =>
      recitation.startMs + time * 1000 >= item.fromMs &&
      recitation.startMs + time * 1000 < item.toMs
  )
  const src = asset?.src

  useEffect(() => {
    let active = true
    const canvas = canvasRef.current
    if (!canvas) return
    Promise.all([
      document.fonts.load('48px "Amiri Quran"'),
      document.fonts.load('48px "Amiri"'),
    ]).then(() => {
      if (active)
        try {
          drawOverlay(canvas, verse?.text ?? null, text)
          setError("")
        } catch (e) {
          setError(e instanceof Error ? e.message : "تعذر عرض النص")
        }
    })
    return () => {
      active = false
    }
  }, [verse?.text, text, width, height])

  useEffect(() => {
    const audio = audioRef.current
    const background = bgRef.current
    return () => {
      audio?.pause()
      background?.pause()
    }
  }, [recitation.audioUrl, src])

  const syncBackground = (position: number, play: boolean) => {
    const bg = bgRef.current
    if (!bg || asset?.type !== "video") return
    const segment = Math.max(0.1, video.end - video.start)
    const target = video.start + (position % segment)
    if (Number.isFinite(bg.duration) && Math.abs(bg.currentTime - target) > 0.3)
      bg.currentTime = Math.min(target, Math.max(0, bg.duration - 0.02))
    if (play && bg.paused) void bg.play().catch(() => {})
    if (!play && !bg.paused) bg.pause()
  }
  const seek = (position: number) => {
    const t = Math.max(0, Math.min(duration, position))
    if (audioRef.current)
      audioRef.current.currentTime = recitation.startMs / 1000 + t
    setTime(t)
    syncBackground(t, playing)
  }
  const toggle = async () => {
    const audio = audioRef.current
    if (!audio) return
    if (!audio.paused) {
      audio.pause()
      syncBackground(time, false)
      return
    }
    try {
      if (
        audio.currentTime < recitation.startMs / 1000 ||
        audio.currentTime >= recitation.endMs / 1000
      )
        seek(0)
      await audio.play()
      syncBackground(
        Math.max(0, audio.currentTime - recitation.startMs / 1000),
        true
      )
    } catch {
      setError("تعذر تشغيل التلاوة، تحقق من الاتصال بالمصدر")
    }
  }
  return (
    <section className="sticky top-8 h-fit space-y-3 rounded-xl border bg-card p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">معاينة المقطع</h3>
        <span className="text-xs text-muted-foreground">{video.ratio}</span>
      </div>
      <div
        className="relative mx-auto max-h-[540px] w-full overflow-hidden rounded-lg bg-black"
        style={{
          aspectRatio: `${width} / ${height}`,
          maxWidth: `${Math.min(width, 400)}px`,
        }}
      >
        {asset?.type === "video" ? (
          <video
            ref={bgRef}
            src={src}
            muted
            playsInline
            preload="metadata"
            className="absolute inset-0 h-full w-full rounded-xl"
            style={{
              objectFit: video.fit,
              objectPosition: `${video.x}% ${video.y}%`,
            }}
          />
        ) : (
          asset && (
            <Image
              src={asset.src}
              alt=""
              fill
              unoptimized
              sizes="(max-width: 640px) 100vw, 400px"
              style={{
                objectFit: video.fit,
                objectPosition: `${video.x}% ${video.y}%`,
              }}
            />
          )
        )}
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          aria-label={verse?.text ?? "نص التلاوة"}
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
      </div>
      <audio
        ref={audioRef}
        src={recitation.audioUrl}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => {
          setPlaying(false)
          bgRef.current?.pause()
        }}
        onTimeUpdate={(event) => {
          const position = Math.max(
            0,
            event.currentTarget.currentTime - recitation.startMs / 1000
          )
          if (position >= duration) {
            event.currentTarget.pause()
            setTime(duration)
            syncBackground(duration, false)
          } else {
            setTime(position)
            syncBackground(position, !event.currentTarget.paused)
          }
        }}
        onEnded={() => {
          setPlaying(false)
          bgRef.current?.pause()
        }}
        onError={() => setError("تعذر تحميل صوت التلاوة")}
      />
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "إيقاف المعاينة" : "تشغيل المعاينة"}
          className="rounded-md bg-primary p-2 text-primary-foreground"
        >
          {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
        </button>
        <input
          aria-label="موضع المعاينة"
          type="range"
          min="0"
          max={duration}
          step="0.1"
          value={Math.min(time, duration)}
          onChange={(event) => seek(Number(event.target.value))}
          className="min-w-0 flex-1 accent-primary"
        />
        <span className="text-xs tabular-nums" dir="ltr">
          {format(time)} / {format(duration)}
        </span>
      </div>
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </section>
  )
}
