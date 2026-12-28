import { describe, expect, it } from "vitest"
import { captionAppearance, captionSchedule } from "./captions"

const verses = [
  { verseNumber: 1, text: "أ", fromMs: 1000, toMs: 2000 },
  { verseNumber: 2, text: "ب", fromMs: 2000, toMs: 3000 },
]
describe("caption animation timing", () => {
  it("overlaps only consecutive verses after the next verse starts", () => {
    const [first, second] = captionSchedule(verses, 1000, 3000, "crossfade")
    expect(first.visibleTo).toBe(1.25)
    expect(captionAppearance(first, 1.125, "crossfade")?.opacity).toBeCloseTo(
      0.5
    )
    expect(captionAppearance(second, 1.125, "crossfade")?.opacity).toBeCloseTo(
      0.5
    )
    expect(captionAppearance(second, 0.99, "crossfade")).toBeNull()
  })
  it("does not bridge a gap between verses", () => {
    const separated = [verses[0], { ...verses[1], fromMs: 2500 }]
    expect(
      captionSchedule(separated, 1000, 3000, "crossfade")[0].visibleTo
    ).toBe(1)
  })
  it("uses the QPC Hafs text for the Uthmanic font without changing timing", () => {
    const withHafs = [{ ...verses[0], qpcText: "نص حفص" }, verses[1]]
    const normal = captionSchedule(withHafs, 1000, 3000, "verse", "amiri")
    const uthmani = captionSchedule(withHafs, 1000, 3000, "verse", "uthmani")
    expect(normal[0].text).toBe("أ")
    expect(uthmani[0].text).toBe("نص حفص")
    expect(uthmani[0].from).toBe(normal[0].from)
    expect(uthmani[1].text).toBe("ب")
  })
  it("settles the rise and zoom animations before the verse ends", () => {
    const [layer] = captionSchedule(verses, 1000, 3000, "rise")
    expect(captionAppearance(layer, 0, "rise")?.offsetY).toBe(24)
    expect(captionAppearance(layer, 0.25, "rise")?.offsetY).toBe(0)
    expect(captionAppearance(layer, 0, "zoom")?.scale).toBe(0.96)
    expect(captionAppearance(layer, 0.25, "zoom")?.scale).toBe(1)
  })
})
