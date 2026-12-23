import type { VideoSettings } from "./types"
export function mediaRect(sourceWidth: number, sourceHeight: number, width: number, height: number, video: Pick<VideoSettings, "fit" | "x" | "y">) {
  const scale = video.fit === "cover" ? Math.max(width / sourceWidth, height / sourceHeight) : Math.min(width / sourceWidth, height / sourceHeight)
  const w = sourceWidth * scale, h = sourceHeight * scale
  return { x: (width - w) * video.x / 100, y: (height - h) * video.y / 100, width: w, height: h }
}
