import type { LocalImage } from "./assets"

export type Ratio = "9:16" | "16:9" | "1:1"
export type VideoSettings = {
  assetId: string
  ratio: Ratio
  fit: "cover" | "contain"
  x: number
  y: number
  start: number
  end: number
  filter: "none" | "muted" | "mono" | "vivid" | "soft"
  blur: number
  quality: "standard" | "quick"
  overlayColor: string
  overlayOpacity: number
}
export type TextSettings = {
  enabled: boolean
  tafsirEnabled?: boolean
  tafsirColor?: string
  tafsirBackground?: boolean
  tafsirBackgroundColor?: string
  tafsirBackgroundOpacity?: number
  verseBrackets?: boolean
  font:
    | "amiri"
    | "uthmani"
    | "sans"
    | "naskh"
    | "scheherazade"
    | "cairo"
    | "ibm"
    | "tajawal"
    | "noto-sans"
  preset: "verse" | "fade" | "rise" | "zoom" | "crossfade"
  size: number
  weight: 400 | 700
  backgroundColor: string
  backgroundOpacity: number
  color: string
  align: "right" | "center" | "left"
  position: "top" | "center" | "bottom"
  background: boolean
  watermark: boolean
  watermarkPosition: "top" | "bottom"
}
export type Verse = {
  verseNumber: number
  text: string
  qpcText?: string | null
  fromMs: number
  toMs: number
}
export type RecitationData = {
  reciterId: number
  chapterId: number
  chapterName: string
  reciterName?: string
  chapterInfo?: {
    versesCount: number
    revelationPlace: string | null
    revelationOrder: number | null
  }
  from: number
  to: number
  audioUrl: string
  startMs: number
  endMs: number
  verses: Verse[]
}
export type TafsirData = {
  chapterId: number
  from: number
  to: number
  resourceId: 16
  name: string
  verses: Array<{ verseNumber: number; text: string }>
}
export type Composition = {
  recitation: RecitationData
  video: VideoSettings
  text: TextSettings
  localImage?: LocalImage | null
  tafsir?: TafsirData | null
}
export const RESOLUTIONS: Record<Ratio, { width: number; height: number }> = {
  "9:16": { width: 720, height: 1280 },
  "16:9": { width: 1280, height: 720 },
  "1:1": { width: 720, height: 720 },
}
export function outputResolution(
  ratio: Ratio,
  quality: VideoSettings["quality"]
) {
  const base = RESOLUTIONS[ratio]
  return quality === "quick"
    ? {
        width: Math.round(base.width * 0.75),
        height: Math.round(base.height * 0.75),
      }
    : base
}
export const DEFAULT_VIDEO: VideoSettings = {
  assetId: "image-islamic-dark_mushaf",
  ratio: "9:16",
  fit: "cover",
  x: 50,
  y: 50,
  start: 0,
  end: 10,
  filter: "none",
  blur: 0,
  quality: "standard",
  overlayColor: "#000000",
  overlayOpacity: 0,
}
export const DEFAULT_TEXT: TextSettings = {
  enabled: true,
  tafsirEnabled: false,
  tafsirColor: "#ffffff",
  tafsirBackground: true,
  tafsirBackgroundColor: "#000000",
  tafsirBackgroundOpacity: 78,
  verseBrackets: false,
  font: "amiri",
  preset: "verse",
  size: 48,
  weight: 400,
  backgroundColor: "#000000",
  backgroundOpacity: 56,
  color: "#ffffff",
  align: "center",
  position: "center",
  background: true,
  watermark: true,
  watermarkPosition: "bottom",
}
