import type { TextSettings } from "./types"

/** Draws verse and optional interpretation using the browser's Arabic shaping engine. */
export function drawOverlay(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  text: string | null,
  settings: TextSettings,
  logo?: CanvasImageSource,
  opacity = 1,
  options: {
    clear?: boolean
    scale?: number
    offsetY?: number
    tafsir?: string
    reserveBottomWatermark?: boolean
  } = {}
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
      uthmani: '"Uthmanic Hafs"',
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
    const maxHeight = height * (options.tafsir ? 0.38 : 0.65)
    do {
      ctx.font = `${settings.weight ?? 400} ${size}px ${family}`
      lines = []
      let line = ""
      const words = text.split(/\s+/)
      if (settings.verseBrackets && words.length) {
        words[0] = `﴿\u202f${words[0]}`
        words[words.length - 1] += "\u202f﴾"
      }
      for (const word of words) {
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
    const top = options.tafsir
      ? settings.position === "top"
        ? height * 0.07
        : (height - block) / 2
      : settings.position === "top"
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
    if (options.tafsir) {
      const motionMargin = settings.preset === "rise" ? 24 * scale : 0
      const tafsirBottom =
        (options.reserveBottomWatermark
          ? height * 0.94 - 20 * scale - height * 0.015
          : height * 0.96) - motionMargin
      const availableTop = Math.max(
        height * 0.53,
        top + block + lineHeight * 0.1 + height * 0.02
      )
      const availableHeight = tafsirBottom - availableTop
      const innerWidth = width * 0.82
      let tafsirSize = 22 * scale
      let tafsirLines: string[] = []
      do {
        ctx.font = `400 ${tafsirSize}px "Noto Naskh Arabic"`
        tafsirLines = []
        let line = ""
        for (const word of options.tafsir.split(/\s+/)) {
          if (ctx.measureText(word).width > innerWidth)
            throw new Error("نص التفسير أطول من مساحة العرض")
          const next = line ? `${line} ${word}` : word
          if (line && ctx.measureText(next).width > innerWidth) {
            tafsirLines.push(line)
            line = word
          } else line = next
        }
        if (line) tafsirLines.push(line)
        if ((tafsirLines.length + 0.5) * tafsirSize * 1.55 <= availableHeight)
          break
        tafsirSize -= scale
      } while (tafsirSize >= 18 * scale)
      if (tafsirSize < 18 * scale)
        throw new Error(
          "التفسير طويل على مساحة الفيديو؛ اختر أبعادًا أطول أو أوقف عرض التفسير"
        )
      const tafsirLineHeight = tafsirSize * 1.55
      const boxHeight = (tafsirLines.length + 0.5) * tafsirLineHeight
      const tafsirTop = tafsirBottom - boxHeight
      if (settings.tafsirBackground ?? true) {
        ctx.save()
        ctx.globalAlpha *= (settings.tafsirBackgroundOpacity ?? 78) / 100
        ctx.fillStyle = settings.tafsirBackgroundColor ?? "#000000"
        ctx.fillRect(width * 0.05, tafsirTop, width * 0.9, boxHeight)
        ctx.restore()
      }
      ctx.textAlign = "right"
      ctx.textBaseline = "top"
      ctx.fillStyle = settings.tafsirColor ?? "#ffffff"
      ctx.font = `400 ${tafsirSize}px "Noto Naskh Arabic"`
      tafsirLines.forEach((line, index) =>
        ctx.fillText(
          line,
          width * 0.91,
          tafsirTop + tafsirLineHeight * (index + 0.25)
        )
      )
    }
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
