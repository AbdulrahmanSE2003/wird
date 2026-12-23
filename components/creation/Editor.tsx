"use client"
import { useProgressStore } from "@/lib/store/progress"
import Image from "next/image"
import { getAsset, MEDIA_ASSETS } from "@/lib/creation/assets"
import type { Ratio, RecitationData } from "@/lib/creation/types"
import CompositionPreview from "./CompositionPreview"

const card = "space-y-3 rounded-xl border bg-card p-5"
const input =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
export function VideoEditor({ recitation }: { recitation: RecitationData }) {
  const video = useProgressStore((s) => s.video)
  const setVideo = useProgressStore((s) => s.setVideo)
  const asset = getAsset(video.assetId)
  const duration = (recitation.endMs - recitation.startMs) / 1000
  const max =
    asset?.type === "video" ? (asset.duration ?? 0) : Math.max(1, duration)
  const shownEnd = Math.min(video.end, max)
  const choose = (id: string) => {
    const a = getAsset(id)
    if (a)
      setVideo({
        assetId: id,
        start: 0,
        end: Math.min(a.duration ?? duration, duration),
      })
  }
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <section className={card}>
          <h3 className="font-semibold">الخلفية</h3>
          <p className="text-xs text-muted-foreground">
            اختر صورة أو فيديو من المكتبة.
          </p>
          <div className="grid max-h-72 grid-cols-3 gap-2 overflow-y-auto">
            {MEDIA_ASSETS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => choose(item.id)}
                aria-pressed={item.id === video.assetId}
                className={`overflow-hidden rounded-md border text-start ${item.id === video.assetId ? "border-primary ring-2 ring-primary" : "border-border"}`}
              >
                <div className="relative aspect-video bg-secondary">
                  {item.type === "image" ? (
                    <Image
                      src={item.src}
                      alt=""
                      fill
                      unoptimized
                      sizes="160px"
                      className="object-cover"
                    />
                  ) : (
                    <video
                      src={item.src}
                      preload="metadata"
                      muted
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <span className="block p-1 text-xs">
                  {item.label} {item.type === "video" ? "• فيديو" : ""}
                </span>
              </button>
            ))}
          </div>
        </section>
        <section className={card}>
          <h3 className="font-semibold">أبعاد المقطع</h3>
          <div className="flex gap-2">
            {(["9:16", "16:9", "1:1"] as Ratio[]).map((ratio) => (
              <button
                key={ratio}
                type="button"
                onClick={() => setVideo({ ratio })}
                aria-pressed={ratio === video.ratio}
                className={`rounded-md border px-4 py-2 text-sm ${ratio === video.ratio ? "border-primary bg-primary-container" : "border-border"}`}
              >
                {ratio}
              </button>
            ))}
          </div>
        </section>
        <section className={card}>
          <h3 className="font-semibold">ملاءمة الخلفية وموضعها</h3>
          <label className="block text-sm">
            الملاءمة
            <select
              value={video.fit}
              onChange={(e) =>
                setVideo({ fit: e.target.value as "cover" | "contain" })
              }
              className={input}
            >
              <option value="cover">ملء الإطار</option>
              <option value="contain">احتواء</option>
            </select>
          </label>
          <label className="block text-sm">
            أفقي{" "}
            <input
              className="w-full accent-primary"
              type="range"
              min="0"
              max="100"
              value={video.x}
              onChange={(e) => setVideo({ x: Number(e.target.value) })}
            />
          </label>
          <label className="block text-sm">
            رأسي{" "}
            <input
              className="w-full accent-primary"
              type="range"
              min="0"
              max="100"
              value={video.y}
              onChange={(e) => setVideo({ y: Number(e.target.value) })}
            />
          </label>
        </section>
        <section className={card}>
          <h3 className="font-semibold">مقطع الخلفية</h3>
          <p className="text-xs text-muted-foreground">
            {asset?.type === "video"
              ? `مدة الفيديو ${max.toFixed(1)} ثانية. يُكرر المقطع المحدد حتى تنتهي التلاوة.`
              : "تُكرر الصورة الثابتة حتى تنتهي التلاوة."}
          </p>
          <label className="block text-sm">
            البداية: {video.start.toFixed(1)} ث{" "}
            <input
              disabled={asset?.type !== "video"}
              className="w-full accent-primary"
              type="range"
              min="0"
              max={Math.max(0, max - 0.1)}
              step="0.1"
              value={Math.min(video.start, Math.max(0, max - 0.1))}
              onChange={(e) => {
                const start = Number(e.target.value)
                setVideo({ start, end: Math.max(start + 0.1, video.end) })
              }}
            />
          </label>
          <label className="block text-sm">
            {asset?.type === "image" ? "مدة الصورة" : "النهاية"}:{" "}
            {shownEnd.toFixed(1)} ث{" "}
            <input
              className="w-full accent-primary"
              type="range"
              min="0.1"
              max={max}
              step="0.1"
              value={shownEnd}
              onChange={(e) => {
                const end = Number(e.target.value)
                setVideo({
                  end,
                  start: Math.min(video.start, Math.max(0, end - 0.1)),
                })
              }}
            />
          </label>
          <p className="text-xs text-muted-foreground">
            مدة المقطع المختار: {Math.max(0, shownEnd - video.start).toFixed(1)}{" "}
            ث • مدة التلاوة: {duration.toFixed(1)} ث
          </p>
        </section>
      </div>
      <CompositionPreview recitation={recitation} />
    </div>
  )
}
export function StylingEditor({ recitation }: { recitation: RecitationData }) {
  const text = useProgressStore((s) => s.text),
    setText = useProgressStore((s) => s.setText)
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <section className={card}>
          <h3 className="font-semibold">النص القرآني</h3>
          <label className="flex gap-2 text-sm">
            <input
              type="checkbox"
              checked={text.enabled}
              onChange={(e) => setText({ enabled: e.target.checked })}
            />{" "}
            إظهار الآيات
          </label>
          <label className="block text-sm">
            الخط
            <select
              className={input}
              value={text.font}
              onChange={(e) =>
                setText({ font: e.target.value as "amiri" | "sans" })
              }
            >
              <option value="amiri">أميري قرآن</option>
              <option value="sans">أميري</option>
            </select>
          </label>
          <label className="block text-sm">
            حجم النص: {text.size}
            <input
              className="w-full accent-primary"
              type="range"
              min="24"
              max="80"
              value={text.size}
              onChange={(e) => setText({ size: Number(e.target.value) })}
            />
          </label>
          <label className="flex items-center gap-3 text-sm">
            لون النص
            <input
              aria-label="لون النص"
              type="color"
              value={text.color}
              onChange={(e) => setText({ color: e.target.value })}
            />
          </label>
          <label className="flex gap-2 text-sm">
            <input
              type="checkbox"
              checked={text.background}
              onChange={(e) => setText({ background: e.target.checked })}
            />{" "}
            خلفية للنص لتحسين القراءة
          </label>
        </section>
        <section className={card}>
          <h3 className="font-semibold">الموضع والمحاذاة</h3>
          <label className="block text-sm">
            الموضع
            <select
              className={input}
              value={text.position}
              onChange={(e) =>
                setText({
                  position: e.target.value as "top" | "center" | "bottom",
                })
              }
            >
              <option value="top">أعلى</option>
              <option value="center">وسط</option>
              <option value="bottom">أسفل</option>
            </select>
          </label>
          <label className="block text-sm">
            المحاذاة
            <select
              className={input}
              value={text.align}
              onChange={(e) =>
                setText({
                  align: e.target.value as "right" | "center" | "left",
                })
              }
            >
              <option value="right">يمين</option>
              <option value="center">وسط</option>
              <option value="left">يسار</option>
            </select>
          </label>
        </section>
        <section className={card}>
          <h3 className="font-semibold">العلامة المائية</h3>
          <label className="flex gap-2 text-sm">
            <input
              type="checkbox"
              checked={text.watermark}
              onChange={(e) => setText({ watermark: e.target.checked })}
            />{" "}
            إظهار وِرد
          </label>
          <label className="block text-sm">
            الموضع
            <select
              className={input}
              value={text.watermarkPosition}
              onChange={(e) =>
                setText({
                  watermarkPosition: e.target.value as "top" | "bottom",
                })
              }
            >
              <option value="top">أعلى</option>
              <option value="bottom">أسفل</option>
            </select>
          </label>
        </section>
      </div>
      <CompositionPreview recitation={recitation} />
    </div>
  )
}
