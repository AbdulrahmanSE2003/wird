import { getAsset } from "./assets"
import { RESOLUTIONS, type Composition } from "./types"
import { clipDuration, MAX_CLIP_DURATION_MS } from "@/lib/quran/clip-duration"

export function validateComposition({ recitation, video, text }: Composition) {
  const asset = getAsset(video.assetId)
  const resolution = RESOLUTIONS[video.ratio]
  const duration = (recitation.endMs - recitation.startMs) / 1000
  if (!asset || !resolution || !Number.isFinite(duration) || duration <= 0 || duration * 1000 > MAX_CLIP_DURATION_MS || !Number.isFinite(video.start) || !Number.isFinite(video.end) || video.start < 0 || video.end - video.start < 0.09 || video.end > (asset.type === "video" ? (asset.duration ?? 0) + 0.05 : 60) || ![video.x, video.y].every((n) => Number.isFinite(n) && n >= 0 && n <= 100) || !["cover", "contain"].includes(video.fit)) throw new Error("إعدادات المقطع غير صالحة")
  if (!["amiri", "sans"].includes(text.font) || !["left", "center", "right"].includes(text.align) || !["top", "center", "bottom"].includes(text.position) || !["top", "bottom"].includes(text.watermarkPosition) || !Number.isFinite(text.size) || text.size < 24 || text.size > 80 || !/^#[0-9a-f]{6}$/i.test(text.color) || typeof text.enabled !== "boolean" || typeof text.background !== "boolean" || typeof text.watermark !== "boolean") throw new Error("إعدادات النص غير صالحة")
  const timing = recitation.verses.map((verse) => ({ verseNumber: verse.verseNumber, fromMs: verse.fromMs, toMs: verse.toMs }))
  if (recitation.verses.length !== recitation.to - recitation.from + 1 || recitation.verses[0]?.fromMs !== recitation.startMs || recitation.verses[recitation.verses.length - 1]?.toMs !== recitation.endMs || recitation.verses.some((verse, index) => verse.verseNumber !== recitation.from + index || !verse.text) || clipDuration(timing, recitation.from, recitation.to) !== recitation.endMs - recitation.startMs) throw new Error("نص الآيات أو توقيتاتها غير مكتمل")
  return { asset, resolution, duration }
}
