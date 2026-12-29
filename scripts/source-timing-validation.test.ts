import { describe, expect, it } from "vitest"
import { prepareSourceVerses } from "./source-timing-validation.mjs"

describe("source timing boundaries", () => {
  const first = {
    verse_key: "2:1",
    timestamp_from: 0,
    timestamp_to: 1020,
    segments: [[1, 0, 900]],
  }
  const second = {
    verse_key: "2:2",
    timestamp_from: 1000,
    timestamp_to: 2000,
    segments: [[1, 1000, 1900]],
  }
  it("trims a tiny overlap only when the source has finished all spoken words", () => {
    const result = prepareSourceVerses(2, [first, second])
    expect(result[0].to_ms).toBe(1000)
    expect(result[0].segments).toEqual(first.segments)
    expect(first.timestamp_to).toBe(1020)
  })
  it("refuses to trim spoken words or a large overlap", () => {
    expect(() =>
      prepareSourceVerses(2, [{ ...first, segments: [[1, 0, 1010]] }, second])
    ).toThrow()
    expect(() =>
      prepareSourceVerses(2, [{ ...first, timestamp_to: 1200 }, second])
    ).toThrow()
  })
})
