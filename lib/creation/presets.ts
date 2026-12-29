import {
  DEFAULT_TEXT,
  DEFAULT_VIDEO,
  type TextSettings,
  type VideoSettings,
} from "./types"

export const PRESET_STORAGE_KEY = "wird-style-presets-v1"
export const MAX_PRESETS = 3
export type StylePreset = {
  version: 1
  id: string
  name: string
  video: Omit<VideoSettings, "assetId">
  text: TextSettings
}

/** A preset is an explicit whitelist: media and recitation never enter storage. */
export function snapshotPreset(
  name: string,
  video: VideoSettings,
  text: TextSettings,
  id = crypto.randomUUID()
): StylePreset {
  const {
    ratio,
    fit,
    x,
    y,
    filter,
    blur,
    quality,
    compression,
    overlayColor,
    overlayOpacity,
  } = video
  const {
    enabled,
    tafsirEnabled,
    tafsirColor,
    tafsirBackground,
    tafsirBackgroundColor,
    tafsirBackgroundOpacity,
    verseBrackets,
    font,
    preset,
    size,
    weight,
    backgroundColor,
    backgroundOpacity,
    color,
    align,
    position,
    background,
    watermark,
    watermarkPosition,
  } = text
  return {
    version: 1,
    id,
    name: name.trim().slice(0, 40),
    video: {
      ratio,
      fit,
      x,
      y,
      filter,
      blur,
      quality,
      compression,
      overlayColor,
      overlayOpacity,
    },
    text: {
      enabled,
      tafsirEnabled,
      tafsirColor,
      tafsirBackground,
      tafsirBackgroundColor,
      tafsirBackgroundOpacity,
      verseBrackets,
      font,
      preset,
      size,
      weight,
      backgroundColor,
      backgroundOpacity,
      color,
      align,
      position,
      background,
      watermark,
      watermarkPosition,
    },
  }
}

function parsePreset(value: unknown): StylePreset | null {
  if (!value || typeof value !== "object") return null
  const input = value as Partial<StylePreset>
  if (
    input.version !== 1 ||
    typeof input.id !== "string" ||
    !input.id ||
    input.id.length > 100 ||
    typeof input.name !== "string" ||
    !input.name.trim() ||
    input.name.length > 40 ||
    !input.video ||
    !input.text
  )
    return null
  const video = { ...DEFAULT_VIDEO, ...input.video }
  const text = { ...DEFAULT_TEXT, ...input.text }
  const validColor = (v: unknown) =>
    typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v)
  const between = (v: unknown, min: number, max: number) =>
    typeof v === "number" && Number.isFinite(v) && v >= min && v <= max
  if (
    !["9:16", "16:9", "1:1"].includes(video.ratio) ||
    !["cover", "contain"].includes(video.fit) ||
    !between(video.x, 0, 100) ||
    !between(video.y, 0, 100) ||
    !["none", "muted", "mono", "vivid", "soft"].includes(video.filter) ||
    !between(video.blur, 0, 8) ||
    !["standard", "balanced", "quick"].includes(video.quality) ||
    !["small", "balanced", "detail"].includes(
      video.compression ?? "balanced"
    ) ||
    !validColor(video.overlayColor) ||
    !between(video.overlayOpacity, 0, 80)
  )
    return null
  if (
    typeof text.enabled !== "boolean" ||
    typeof text.tafsirEnabled !== "boolean" ||
    typeof text.tafsirBackground !== "boolean" ||
    typeof text.verseBrackets !== "boolean" ||
    typeof text.background !== "boolean" ||
    typeof text.watermark !== "boolean" ||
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
    !["verse", "fade", "rise", "zoom", "crossfade"].includes(text.preset) ||
    !between(text.size, 24, 80) ||
    ![400, 700].includes(text.weight) ||
    (["amiri", "uthmani"].includes(text.font) && text.weight !== 400) ||
    !validColor(text.color) ||
    !validColor(text.backgroundColor) ||
    !validColor(text.tafsirColor) ||
    !validColor(text.tafsirBackgroundColor) ||
    !between(text.backgroundOpacity, 0, 100) ||
    !between(text.tafsirBackgroundOpacity, 0, 100) ||
    !["right", "center", "left"].includes(text.align) ||
    !["top", "center", "bottom"].includes(text.position) ||
    !["top", "bottom"].includes(text.watermarkPosition)
  )
    return null
  return snapshotPreset(input.name, video, text, input.id)
}

export function readPresets(storage: Pick<Storage, "getItem">): StylePreset[] {
  try {
    const raw: unknown = JSON.parse(storage.getItem(PRESET_STORAGE_KEY) ?? "[]")
    if (!Array.isArray(raw)) return []
    const seen = new Set<string>()
    return raw
      .map(parsePreset)
      .filter((item): item is StylePreset => {
        if (!item || seen.has(item.id)) return false
        seen.add(item.id)
        return true
      })
      .slice(0, MAX_PRESETS)
  } catch {
    return []
  }
}

export function writePresets(
  storage: Pick<Storage, "setItem">,
  presets: StylePreset[]
) {
  if (presets.length > MAX_PRESETS)
    throw new Error("لا يمكن حفظ أكثر من ٣ بريسيتات")
  storage.setItem(PRESET_STORAGE_KEY, JSON.stringify(presets))
}
