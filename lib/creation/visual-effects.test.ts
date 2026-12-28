import { describe, expect, it } from "vitest"
import {
  cssBackgroundFilter,
  cssBackgroundEffects,
  endingFadeDuration,
  endingFadeLevel,
} from "./visual-effects"

describe("video finishing effects", () => {
  it("fades the last part of audio and image together", () => {
    expect(endingFadeDuration(10)).toBe(0.8)
    expect(endingFadeLevel(9.2, 10)).toBeCloseTo(1)
    expect(endingFadeLevel(9.6, 10)).toBeCloseTo(0.5)
    expect(endingFadeLevel(10, 10)).toBe(0)
  })
  it("shortens the fade for short clips", () => {
    expect(endingFadeDuration(2)).toBe(0.5)
    expect(endingFadeLevel(1.75, 2)).toBeCloseTo(0.5)
  })
  it("has a neutral default background", () => {
    expect(cssBackgroundFilter("none")).toBe("none")
    expect(cssBackgroundEffects("none", 0)).toBe("none")
    expect(cssBackgroundEffects("none", 2)).toBe("blur(2px)")
    expect(cssBackgroundEffects("mono", 2)).toBe("grayscale(1) blur(2px)")
    expect(cssBackgroundEffects("vivid", 0)).toBe("saturate(1.3)")
  })
})
