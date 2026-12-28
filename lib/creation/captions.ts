import type { TextSettings, Verse } from "./types"

export type CaptionLayer = {
  text: string
  from: number
  to: number
  visibleTo: number
  fadeOutAt: number
  transition: number
}

/** Times are seconds relative to the selected clip, never inferred word timings. */
export function captionSchedule(
  verses: Verse[],
  startMs: number,
  endMs: number,
  preset: TextSettings["preset"],
  font?: TextSettings["font"]
): CaptionLayer[] {
  const duration = (endMs - startMs) / 1000
  return verses.map((verse, index) => {
    const from = Math.max(0, (verse.fromMs - startMs) / 1000)
    const to = Math.min(duration, (verse.toMs - startMs) / 1000)
    const transition = Math.min(0.25, (to - from) / 2)
    const next = verses[index + 1]
    const nextFrom = next ? (next.fromMs - startMs) / 1000 : Infinity
    const overlap =
      preset === "crossfade" &&
      nextFrom >= to - 0.001 &&
      nextFrom <= to + 0.05 &&
      nextFrom < duration
    const visibleTo = overlap ? Math.min(duration, nextFrom + transition) : to
    return {
      text: font === "uthmani" ? verse.qpcText || verse.text : verse.text,
      from,
      to,
      visibleTo,
      fadeOutAt: overlap ? nextFrom : to - transition,
      transition,
    }
  })
}

export function captionAppearance(
  layer: CaptionLayer,
  time: number,
  preset: TextSettings["preset"]
) {
  if (time < layer.from || time >= layer.visibleTo) return null
  if (preset === "verse") return { opacity: 1, scale: 1, offsetY: 0 }
  const entrance = Math.min(
    1,
    Math.max(0, (time - layer.from) / layer.transition)
  )
  const exit = Math.min(
    1,
    Math.max(0, (layer.visibleTo - time) / layer.transition)
  )
  return {
    opacity: Math.min(entrance, exit),
    scale: preset === "zoom" ? 0.96 + 0.04 * entrance : 1,
    offsetY: preset === "rise" ? 24 * (1 - entrance) : 0,
  }
}
