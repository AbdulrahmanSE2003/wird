import type { TextSettings } from "./types"

/** Draws one unmodified verse using the browser's Arabic shaping engine. */
export function drawOverlay(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  text: string | null,
  settings: TextSettings,
  logo?: CanvasImageSource,
  opacity = 1,
  options: { clear?: boolean; scale?: number; offsetY?: number } = {}
) {
  const ctx = canvas.getContext("2d") as
    CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null
  if (!ctx) throw new Error("المتصفح لا يدعم رسم النص")
  const width = canvas.width,
    height = canvas.height,
    scale = width / 720
  if (options.clear !== false) ctx.clearRect(0, 0, width, height)
  ctx.direction = "rtl"
  if (settings.enabled && text) {
    ctx.save()
    ctx.globalAlpha = Math.max(0, Math.min(1, opacity))
    const motionScale = options.scale ?? 1
    ctx.translate(width / 2, height / 2 + (options.offsetY ?? 0) * scale)
    ctx.scale(motionScale, motionScale)
    ctx.translate(-width / 2, -height / 2)
    const family = {
      amiri: '"Amiri Quran"',
      sans: '"Amiri"',
      naskh: '"Noto Naskh Arabic"',
      scheherazade: '"Scheherazade New"',
      cairo: '"Cairo"',
      tajawal: '"Tajawal"',
      "noto-sans": '"Noto Sans Arabic"',
      ibm: '"IBM Plex Sans Arabic"',
    }[settings.font]
    let size = settings.size * scale
    let lines: string[] = []
    const maxWidth = width * 0.82
    const maxHeight = height * 0.65
    do {
      ctx.font = `${settings.weight ?? 400} ${size}px ${family}`
      lines = []
      let line = ""
      for (const word of text.split(/\s+/)) {
        const candidate = line ? `${line} ${word}` : word
        if (ctx.measureText(word).width > maxWidth)
          throw new Error("النص أطول من مساحة العرض المتاحة")
        if (line && ctx.measureText(candidate).width > maxWidth) {
          lines.push(line)
          line = word
        } else line = candidate
      }
      if (line) lines.push(line)
      if (lines.length * size * 1.8 <= maxHeight) break
      size -= 2 * scale
    } while (size >= 20 * scale)
    if (size < 20 * scale)
      throw new Error(
        "الآية طويلة جدًا لمساحة النص؛ قلّل حجم الخط أو غيّر الأبعاد"
      )
    const lineHeight = size * 1.8
    const block = lines.length * lineHeight
    const top =
      settings.position === "top"
        ? height * 0.12
        : settings.position === "bottom"
          ? height * 0.88 - block
          : (height - block) / 2
    if (settings.background) {
      ctx.fillStyle = settings.backgroundColor ?? "#000000"
      ctx.save()
      ctx.globalAlpha *= (settings.backgroundOpacity ?? 56) / 100
      ctx.fillRect(
        width * 0.05,
        top - lineHeight * 0.1,
        width * 0.9,
        block + lineHeight * 0.2
      )
      ctx.restore()
    }
    ctx.font = `${settings.weight ?? 400} ${size}px ${family}`
    ctx.textAlign = settings.align
    ctx.textBaseline = "middle"
    ctx.fillStyle = settings.color
    ctx.shadowColor = "rgba(0,0,0,.7)"
    ctx.shadowBlur = 5 * scale
    const x =
      settings.align === "center"
        ? width / 2
        : settings.align === "right"
          ? width * 0.91
          : width * 0.09
    lines.forEach((item, i) =>
      ctx.fillText(item, x, top + lineHeight * (i + 0.5))
    )
    ctx.shadowBlur = 0
    ctx.restore()
  }
  if (settings.watermark) {
    ctx.font = `600 ${24 * scale}px "IBM Plex Sans Arabic"`
    ctx.textAlign = "right"
    ctx.textBaseline = "middle"
    ctx.fillStyle = "rgba(255,255,255,.65)"
    ctx.shadowColor = "rgba(0,0,0,.8)"
    ctx.shadowBlur = 4 * scale
    const y =
      settings.watermarkPosition === "top" ? height * 0.06 : height * 0.94
    const logoSize = 38 * scale
    if (logo)
      ctx.drawImage(
        logo,
        width * 0.94 - logoSize,
        y - logoSize / 2,
        logoSize,
        logoSize
      )
    ctx.fillText("وِرْد", width * 0.94 - logoSize - 6 * scale, y)
    ctx.shadowBlur = 0
  }
}
