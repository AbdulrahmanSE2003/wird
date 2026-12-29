import { describe, expect, it } from "vitest"
import { DEFAULT_TEXT, DEFAULT_VIDEO, type Composition } from "./types"
import { validateComposition } from "./validate"
import { mediaRect } from "./geometry"

const clip = (): Composition => ({
  recitation: {
    reciterId: 2,
    chapterId: 1,
    chapterName: "الفاتحة",
    from: 1,
    to: 1,
    audioUrl: "https://example.com/audio.mp3",
    startMs: 1000,
    endMs: 151000,
    verses: [{ verseNumber: 1, text: "بِسْمِ اللَّهِ", fromMs: 1000, toMs: 151000 }],
  },
  video: { ...DEFAULT_VIDEO },
  text: { ...DEFAULT_TEXT },
})
describe("composition validation", () => {
  it("accepts exactly 150 seconds and rejects a longer range", () => {
    const input = clip()
    expect(validateComposition(input).duration).toBe(150)
    input.recitation.endMs++
    input.recitation.verses[0].toMs++
    expect(() => validateComposition(input)).toThrow()
  })
  it("rejects missing timing and unknown assets", () => {
    const input = clip()
    input.recitation.verses = []
    expect(() => validateComposition(input)).toThrow()
    input.video.assetId = "missing"
    expect(() => validateComposition(input)).toThrow()
  })

  it("accepts the new quality choices and rejects unsupported compression", () => {
    const input = clip()
    input.video.quality = "balanced"
    input.video.compression = "detail"
    expect(validateComposition(input).resolution).toEqual({
      width: 630,
      height: 1120,
    })
    input.video.compression = "invalid" as typeof input.video.compression
    expect(() => validateComposition(input)).toThrow()
  })

  it("accepts a temporary local image only while its browser URL is available", () => {
    const input = clip()
    input.video.assetId = "local-image"
    expect(() => validateComposition(input)).toThrow()
    input.localImage = { url: "blob:local-image", mimeType: "image/png" }
    expect(validateComposition(input).asset.src).toBe("blob:local-image")
    input.localImage.url = "https://example.com/image.png"
    expect(() => validateComposition(input)).toThrow()
  })

  it("preserves aspect ratio for cover and contain", () => {
    expect(
      mediaRect(1920, 1080, 720, 1280, { fit: "cover", x: 50, y: 50 }).height
    ).toBe(1280)
    const rect = mediaRect(1920, 1080, 720, 1280, {
      fit: "contain",
      x: 50,
      y: 50,
    })
    expect(rect.width).toBe(720)
    expect(rect.height).toBeCloseTo(405)
    expect(rect.y).toBeCloseTo(437.5)
  })
})
