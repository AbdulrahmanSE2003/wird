import { drawOverlay } from "../overlay"
import type { TextSettings } from "../types"

type Input = {
  width: number
  height: number
  verses: Array<{ text: string; tafsir?: string; from: number; to: number }>
  settings: TextSettings
}
self.onmessage = async (event: MessageEvent<Input>) => {
  try {
    const { width, height, verses, settings } = event.data
    if (
      typeof OffscreenCanvas === "undefined" ||
      ((settings.enabled || settings.watermark) &&
        typeof FontFace === "undefined")
    )
      throw new Error("المتصفح لا يدعم تحضير النص خارج واجهة التطبيق")
    if (settings.enabled) {
      const fonts = (self as unknown as { fonts: FontFaceSet }).fonts
      const [name, url] = {
        amiri: ["Amiri Quran", "/api/ffmpeg-core/amiri-quran.woff2"],
        uthmani: ["Uthmanic Hafs", "/fonts/uthmanic-hafs.woff2"],
        tajawal: [
          "Tajawal",
          `/api/ffmpeg-core/tajawal-${settings.weight ?? 400}.woff2`,
        ],
        "noto-sans": [
          "Noto Sans Arabic",
          `/api/ffmpeg-core/noto-sans-${settings.weight ?? 400}.woff2`,
        ],
        cairo: [
          "Cairo",
          `/api/ffmpeg-core/cairo-${settings.weight ?? 400}.woff2`,
        ],
        ibm: [
          "IBM Plex Sans Arabic",
          `/api/ffmpeg-core/ibm-${settings.weight ?? 400}.woff2`,
        ],
        sans: [
          "Amiri",
          `/api/ffmpeg-core/amiri${settings.weight === 700 ? "-700" : ""}.woff2`,
        ],
        naskh: [
          "Noto Naskh Arabic",
          `/api/ffmpeg-core/naskh${settings.weight === 700 ? "-700" : ""}.woff2`,
        ],
        scheherazade: [
          "Scheherazade New",
          `/api/ffmpeg-core/scheherazade${settings.weight === 700 ? "-700" : ""}.woff2`,
        ],
      }[settings.font]
      const face = await new FontFace(name, `url(${url})`, {
        weight: String(settings.weight ?? 400),
      }).load()
      fonts.add(face)
    }
    if (
      settings.tafsirEnabled &&
      (settings.font !== "naskh" || (settings.weight ?? 400) !== 400)
    ) {
      const fonts = (self as unknown as { fonts: FontFaceSet }).fonts
      fonts.add(
        await new FontFace(
          "Noto Naskh Arabic",
          "url(/api/ffmpeg-core/naskh.woff2)",
          { weight: "400" }
        ).load()
      )
    }
    let logo: ImageBitmap | undefined
    if (settings.watermark) {
      const fonts = (self as unknown as { fonts: FontFaceSet }).fonts
      fonts.add(
        await new FontFace(
          "IBM Plex Sans Arabic",
          "url(/api/ffmpeg-core/ibm.woff2)",
          { weight: "600" }
        ).load()
      )
      const response = await fetch("/images/logo-transparent.png")
      if (!response.ok) throw new Error("تعذر تحميل شعار العلامة المائية")
      logo = await createImageBitmap(await response.blob())
    }
    const canvas = new OffscreenCanvas(width, height)
    const results: Array<{ data: ArrayBuffer; from: number; to: number }> = []
    const list = settings.enabled ? verses : []
    for (const item of list) {
      drawOverlay(
        canvas,
        item.text,
        { ...settings, watermark: false },
        undefined,
        1,
        {
          tafsir: item.tafsir,
          reserveBottomWatermark:
            settings.watermark && settings.watermarkPosition === "bottom",
        }
      )
      const blob = await canvas.convertToBlob({ type: "image/png" })
      results.push({
        data: await blob.arrayBuffer(),
        from: item.from,
        to: item.to,
      })
    }
    let watermark: ArrayBuffer | null = null
    if (settings.watermark) {
      drawOverlay(canvas, null, { ...settings, enabled: false }, logo)
      watermark = await (
        await canvas.convertToBlob({ type: "image/png" })
      ).arrayBuffer()
    }
    logo?.close()
    canvas.width = 0
    canvas.height = 0
    self.postMessage(
      { results, watermark },
      {
        transfer: [
          ...results.map((item) => item.data),
          ...(watermark ? [watermark] : []),
        ],
      }
    )
  } catch (error) {
    self.postMessage({
      error: error instanceof Error ? error.message : "تعذر تجهيز النص",
    })
  }
}
