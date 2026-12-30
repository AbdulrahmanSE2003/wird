"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Pause, Play } from "lucide-react"
import Image from "next/image"
import { toast } from "sonner"
import { formatClock } from "@/lib/format"
import { useProgressStore } from "@/lib/store/progress"
import { matchesTafsir } from "@/lib/creation/tafsir"
import { resolveAsset } from "@/lib/creation/assets"
import {
  cssBackgroundEffects,
  endingFadeLevel,
} from "@/lib/creation/visual-effects"
import { drawOverlay } from "@/lib/creation/overlay"
import { captionAppearance, captionSchedule } from "@/lib/creation/captions"
import { type RecitationData, RESOLUTIONS } from "@/lib/creation/types"

let resources: Promise<HTMLImageElement> | undefined
function loadResources() {
  return (resources ??= Promise.all([
    document.fonts.load('48px "Amiri Quran"'),
    document.fonts.load('48px "Uthmanic Hafs"'),
    document.fonts.load('48px "Amiri"'),
    document.fonts.load('48px "Noto Naskh Arabic"'),
    document.fonts.load('48px "Scheherazade New"'),
    document.fonts.load('400 48px "IBM Plex Sans Arabic"'),
    document.fonts.load('700 48px "IBM Plex Sans Arabic"'),
    document.fonts.load('400 48px "Tajawal"'),
    document.fonts.load('700 48px "Tajawal"'),
    document.fonts.load('400 48px "Noto Sans Arabic"'),
    document.fonts.load('700 48px "Noto Sans Arabic"'),
    document.fonts.load('400 48px "Cairo"'),
    document.fonts.load('700 48px "Cairo"'),
    document.fonts.load('700 48px "Amiri"'),
    document.fonts.load('700 48px "Noto Naskh Arabic"'),
    document.fonts.load('700 48px "Scheherazade New"'),
    document.fonts.load('600 24px "IBM Plex Sans Arabic"'),
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new window.Image()
      img.onload = () => resolve(img)
      img.onerror = () => reject(new Error("تعذر تحميل الشعار"))
      img.src = "/images/logo-transparent.png"
    }),
  ])
    .then((items) => items[items.length - 1] as HTMLImageElement)
    .catch((error) => {
      resources = undefined
      throw error
    }))
}
export default function CompositionPreview({
  recitation,
}: {
  recitation: RecitationData
}) {
  const video = useProgressStore((state) => state.video)
  const text = useProgressStore((state) => state.text)
  const localImage = useProgressStore((state) => state.localImage)
  const tafsir = useProgressStore((state) => state.tafsir)
  const asset = resolveAsset(video.assetId, localImage)
  const audioRef = useRef<HTMLAudioElement>(null)
  const bgRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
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
    loadResources()
      .then((logo) => {
        if (active)
          try {
            const schedule = captionSchedule(
              recitation.verses,
              recitation.startMs,
              recitation.endMs,
              text.preset ?? "verse",
              text.font
            )
            let clear = true
            for (const [index, layer] of schedule.entries()) {
              const appearance = captionAppearance(
                layer,
                time,
                text.preset ?? "verse"
              )
              if (!appearance) continue
              drawOverlay(
                canvas,
                layer.text,
                { ...text, watermark: false },
                undefined,
                appearance.opacity,
                {
                  clear,
                  scale: appearance.scale,
                  offsetY: appearance.offsetY,
                  reserveBottomWatermark:
                    text.watermark && text.watermarkPosition === "bottom",
                  tafsir:
                    text.tafsirEnabled && matchesTafsir(tafsir, recitation)
                      ? tafsir.verses[index]?.text
                      : undefined,
                }
              )
              clear = false
            }
            drawOverlay(canvas, null, { ...text, enabled: false }, logo, 1, {
              clear,
            })
          } catch (e) {
            toast.error(
              e instanceof Error ? e.message : "تعذر عرض النص",
              { id: "preview-error" }
            )
          }
      })
      .catch(() => {
        if (active)
          toast.error("تعذر تحميل الخط أو الشعار", {
            id: "preview-error",
          })
      })
    return () => {
      active = false
    }
  }, [
    text,
    width,
    height,
    time,
    recitation.verses,
    recitation.startMs,
    recitation.endMs,
    recitation,
    tafsir,
  ])

  useEffect(() => {
    if (!playing) return
    let frame = 0
    const update = () => {
      const audio = audioRef.current
      if (audio && !audio.paused) {
        audio.volume = endingFadeLevel(
          audio.currentTime - recitation.startMs / 1000,
          duration
        )
        setTime(
          Math.max(
            0,
            Math.min(duration, audio.currentTime - recitation.startMs / 1000)
          )
        )
      }
      frame = requestAnimationFrame(update)
    }
    frame = requestAnimationFrame(update)
    return () => cancelAnimationFrame(frame)
  }, [playing, text.preset, duration, recitation.startMs])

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
    const segment =
      Number.isFinite(bg.duration) && bg.duration > 0
        ? bg.duration
        : (asset.duration ?? 0)
    const target = segment > 0 ? position % segment : 0
    if (Number.isFinite(bg.duration) && Math.abs(bg.currentTime - target) > 0.3)
      bg.currentTime = Math.min(target, Math.max(0, bg.duration - 0.02))
    if (play && bg.paused) void bg.play().catch(() => {})
    if (!play && !bg.paused) bg.pause()
  }
  const seek = (position: number) => {
    const t = Math.max(0, Math.min(duration, position))
    if (audioRef.current) {
      audioRef.current.currentTime = recitation.startMs / 1000 + t
      audioRef.current.volume = endingFadeLevel(t, duration)
    }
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
      toast.error("تعذر تشغيل التلاوة، تحقق من الاتصال بالمصدر", {
        id: "preview-error",
      })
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
            loop
            playsInline
            preload="metadata"
            className="absolute inset-0 h-full w-full rounded-xl"
            style={{
              filter: cssBackgroundEffects(video.filter, video.blur ?? 0),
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
                filter: cssBackgroundEffects(video.filter, video.blur ?? 0),
                objectFit: video.fit,
                objectPosition: `${video.x}% ${video.y}%`,
              }}
            />
          )
        )}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundColor: video.overlayColor ?? "#000000",
            opacity: (video.overlayOpacity ?? 0) / 100,
          }}
        />
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          aria-label={verse?.text ?? "نص التلاوة"}
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-black"
          style={{ opacity: 1 - endingFadeLevel(time, duration) }}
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
        onError={() =>
          toast.error("تعذر تحميل صوت التلاوة", { id: "preview-error" })
        }
      />
      <div className="flex items-center gap-3">
        <Button
          type="button"
          size="icon"
          onClick={toggle}
          aria-label={playing ? "إيقاف المعاينة" : "تشغيل المعاينة"}
          className="rounded-md bg-primary p-2 text-primary-foreground"
        >
          {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
        </Button>
        <Slider
          aria-label="موضع المعاينة"
          min={0}
          max={duration}
          step={0.1}
          value={[Math.min(time, duration)]}
          onValueChange={([value]) => seek(value)}
          className="min-w-0 flex-1 accent-primary"
        />
        <span className="font-sans text-xs tabular-nums" dir="ltr">
          {formatClock(time)} / {formatClock(duration)}
        </span>
      </div>
    </section>
  )
}
