import { matchesTafsir } from "./tafsir"
import { resolveAsset } from "./assets"
import { RESOLUTIONS, outputResolution, type Composition } from "./types"
import { clipDuration, MAX_CLIP_DURATION_MS } from "@/lib/quran/clip-duration"

export function validateComposition({
  recitation,
  video,
  text,
  localImage,
  tafsir,
}: Composition) {
  const asset = resolveAsset(video.assetId, localImage)
  const resolution = RESOLUTIONS[video.ratio]
    ? outputResolution(video.ratio, video.quality ?? "standard")
    : undefined
  const duration = (recitation.endMs - recitation.startMs) / 1000
  if (
    !asset ||
    !resolution ||
    !Number.isFinite(duration) ||
    duration <= 0 ||
    duration * 1000 > MAX_CLIP_DURATION_MS ||
    !Number.isFinite(video.start) ||
    !Number.isFinite(video.end) ||
    video.start < 0 ||
    video.end - video.start < 0.09 ||
    video.end > (asset.type === "video" ? (asset.duration ?? 0) + 0.05 : 150) ||
    ![video.x, video.y].every(
      (n) => Number.isFinite(n) && n >= 0 && n <= 100
    ) ||
    !["cover", "contain"].includes(video.fit) ||
    !["none", "muted", "mono", "vivid", "soft"].includes(
      video.filter ?? "none"
    ) ||
    !["standard", "quick"].includes(video.quality ?? "standard") ||
    !Number.isFinite(video.blur ?? 0) ||
    (video.blur ?? 0) < 0 ||
    (video.blur ?? 0) > 8 ||
    !/^#[0-9a-f]{6}$/i.test(video.overlayColor ?? "#000000") ||
    !Number.isFinite(video.overlayOpacity ?? 0) ||
    (video.overlayOpacity ?? 0) < 0 ||
    (video.overlayOpacity ?? 0) > 80
  )
    throw new Error("إعدادات المقطع غير صالحة")
  if (
    ![
      "amiri",
      "uthmani",
      "sans",
      "naskh",
      "scheherazade",
      "cairo",
      "ibm",
      "tajawal",
      "noto-sans",
    ].includes(text.font) ||
    !["verse", "fade", "rise", "zoom", "crossfade"].includes(
      text.preset ?? "verse"
    ) ||
    !["left", "center", "right"].includes(text.align) ||
    !["top", "center", "bottom"].includes(text.position) ||
    !["top", "bottom"].includes(text.watermarkPosition) ||
    ![400, 700].includes(text.weight ?? 400) ||
    (["amiri", "uthmani"].includes(text.font) &&
      (text.weight ?? 400) !== 400) ||
    !/^#[0-9a-f]{6}$/i.test(text.backgroundColor ?? "#000000") ||
    !Number.isFinite(text.backgroundOpacity ?? 56) ||
    (text.backgroundOpacity ?? 56) < 0 ||
    (text.backgroundOpacity ?? 56) > 100 ||
    !Number.isFinite(text.size) ||
    text.size < 24 ||
    text.size > 80 ||
    !/^#[0-9a-f]{6}$/i.test(text.color) ||
    !/^#[0-9a-f]{6}$/i.test(text.tafsirColor ?? "#ffffff") ||
    !/^#[0-9a-f]{6}$/i.test(text.tafsirBackgroundColor ?? "#000000") ||
    !Number.isFinite(text.tafsirBackgroundOpacity ?? 78) ||
    (text.tafsirBackgroundOpacity ?? 78) < 0 ||
    (text.tafsirBackgroundOpacity ?? 78) > 100 ||
    (text.tafsirBackground !== undefined &&
      typeof text.tafsirBackground !== "boolean") ||
    typeof text.enabled !== "boolean" ||
    (text.verseBrackets !== undefined &&
      typeof text.verseBrackets !== "boolean") ||
    typeof text.background !== "boolean" ||
    typeof text.watermark !== "boolean"
  )
    throw new Error("إعدادات النص غير صالحة")
  if (
    text.tafsirEnabled &&
    (!text.enabled || !matchesTafsir(tafsir, recitation))
  )
    throw new Error(
      "التفسير غير متاح لكل الآيات المختارة؛ أعد تحميله أو أوقف عرضه"
    )
  const timing = recitation.verses.map((verse) => ({
    verseNumber: verse.verseNumber,
    fromMs: verse.fromMs,
    toMs: verse.toMs,
  }))
  if (
    recitation.verses.length !== recitation.to - recitation.from + 1 ||
    recitation.verses[0]?.fromMs !== recitation.startMs ||
    recitation.verses[recitation.verses.length - 1]?.toMs !==
      recitation.endMs ||
    recitation.verses.some(
      (verse, index) =>
        verse.verseNumber !== recitation.from + index || !verse.text
    ) ||
    clipDuration(timing, recitation.from, recitation.to) !==
      recitation.endMs - recitation.startMs
  )
    throw new Error("نص الآيات أو توقيتاتها غير مكتمل")
  return { asset, resolution, duration }
}
