import { drawOverlay } from "../overlay"
import type { TextSettings } from "../types"

type Input = { width: number; height: number; verses: Array<{ text: string; from: number; to: number }>; settings: TextSettings }
self.onmessage = async (event: MessageEvent<Input>) => {
  try {
    const { width, height, verses, settings } = event.data
    if (typeof OffscreenCanvas === "undefined" || (settings.enabled && typeof FontFace === "undefined")) throw new Error("المتصفح لا يدعم تحضير النص خارج واجهة التطبيق")
    if (settings.enabled) {
      const fonts = (self as unknown as { fonts: FontFaceSet }).fonts
      const [name, url] = settings.font === "amiri" ? ["Amiri Quran", "/api/ffmpeg-core/amiri-quran.woff2"] : ["Amiri", "/api/ffmpeg-core/amiri.woff2"]
      const face = await new FontFace(name, `url(${url})`).load()
      fonts.add(face)
    }
    const canvas = new OffscreenCanvas(width, height)
    const results: Array<{ data: ArrayBuffer; from: number; to: number }> = []
    const list = settings.enabled ? verses : []
    for (const item of list) {
      drawOverlay(canvas, item.text, { ...settings, watermark: false })
      const blob = await canvas.convertToBlob({ type: "image/png" })
      results.push({ data: await blob.arrayBuffer(), from: item.from, to: item.to })
    }
    let watermark: ArrayBuffer | null = null
    if (settings.watermark) {
      drawOverlay(canvas, null, { ...settings, enabled: false })
      watermark = await (await canvas.convertToBlob({ type: "image/png" })).arrayBuffer()
    }
    canvas.width = 0; canvas.height = 0
    self.postMessage({ results, watermark }, { transfer: [...results.map((item) => item.data), ...(watermark ? [watermark] : [])] })
  } catch (error) { self.postMessage({ error: error instanceof Error ? error.message : "تعذر تجهيز النص" }) }
}
