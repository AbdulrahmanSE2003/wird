import type { TextSettings } from "./types"

/** Draws one unmodified verse using the browser's Arabic shaping engine. */
export function drawOverlay(canvas: HTMLCanvasElement | OffscreenCanvas, text: string | null, settings: TextSettings) {
  const ctx = canvas.getContext("2d") as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null
  if (!ctx) throw new Error("المتصفح لا يدعم رسم النص")
  const width = canvas.width, height = canvas.height, scale = width / 720
  ctx.clearRect(0, 0, width, height)
  ctx.direction = "rtl"
  if (settings.enabled && text) {
    const family = settings.font === "amiri" ? '"Amiri Quran"' : '"Amiri"'
    let size = settings.size * scale
    let lines: string[] = []
    const maxWidth = width * 0.82
    const maxHeight = height * 0.65
    do {
      ctx.font = `${size}px ${family}`
      lines = []
      let line = ""
      for (const word of text.split(/\s+/)) {
        const candidate = line ? `${line} ${word}` : word
        if (ctx.measureText(word).width > maxWidth) throw new Error("النص أطول من مساحة العرض المتاحة")
        if (line && ctx.measureText(candidate).width > maxWidth) { lines.push(line); line = word } else line = candidate
      }
      if (line) lines.push(line)
      if (lines.length * size * 1.8 <= maxHeight) break
      size -= 2 * scale
    } while (size >= 20 * scale)
    if (size < 20 * scale) throw new Error("الآية طويلة جدًا لمساحة النص؛ قلّل حجم الخط أو غيّر الأبعاد")
    const lineHeight = size * 1.8
    const block = lines.length * lineHeight
    const top = settings.position === "top" ? height * 0.12 : settings.position === "bottom" ? height * 0.88 - block : (height - block) / 2
    if (settings.background) {
      ctx.fillStyle = "rgba(0,0,0,0.56)"
      ctx.fillRect(width * 0.05, top - lineHeight * 0.1, width * 0.9, block + lineHeight * 0.2)
    }
    ctx.font = `${size}px ${family}`
    ctx.textAlign = settings.align
    ctx.textBaseline = "middle"
    ctx.fillStyle = settings.color
    ctx.shadowColor = "rgba(0,0,0,.7)"
    ctx.shadowBlur = 5 * scale
    const x = settings.align === "center" ? width / 2 : settings.align === "right" ? width * 0.91 : width * 0.09
    lines.forEach((item, i) => ctx.fillText(item, x, top + lineHeight * (i + 0.5)))
    ctx.shadowBlur = 0
  }
  if (settings.watermark) {
    ctx.font = `600 ${24 * scale}px sans-serif`
    ctx.textAlign = "right"
    ctx.textBaseline = "middle"
    ctx.fillStyle = "rgba(255,255,255,.65)"
    ctx.shadowColor = "rgba(0,0,0,.8)"
    ctx.shadowBlur = 4 * scale
    ctx.fillText("وِرْد", width * 0.94, settings.watermarkPosition === "top" ? height * 0.06 : height * 0.94)
    ctx.shadowBlur = 0
  }
}
