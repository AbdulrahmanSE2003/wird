import type { VideoSettings } from "./types"

export function endingFadeDuration(duration: number) {
  return Math.min(0.8, duration / 4)
}
export function endingFadeLevel(time: number, duration: number) {
  const fade = endingFadeDuration(duration)
  return fade > 0 ? Math.max(0, Math.min(1, (duration - time) / fade)) : 1
}
export function cssBackgroundFilter(filter: VideoSettings["filter"]) {
  return filter === "mono"
    ? "grayscale(1)"
    : filter === "vivid"
      ? "saturate(1.3)"
      : filter === "soft"
        ? "contrast(1.1)"
        : filter === "muted"
          ? "saturate(0.7)"
          : "none"
}
