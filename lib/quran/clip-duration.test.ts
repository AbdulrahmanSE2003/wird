import { describe, expect, it } from "vitest"
import { clipDuration, maxEndVerse } from "./clip-duration"

describe("recitation duration limit", () => {
  const timings = [
    { verseNumber: 1, fromMs: 1000, toMs: 51000 },
    { verseNumber: 2, fromMs: 52000, toMs: 151000 },
    { verseNumber: 3, fromMs: 152000, toMs: 154000 },
  ]

  it("includes gaps and permits exactly 150 seconds", () => {
    expect(clipDuration(timings, 1, 2)).toBe(150000)
    expect(maxEndVerse(timings, 1, 3)).toBe(2)
  })

  it("rejects missing and inconsistent timings", () => {
    expect(clipDuration([timings[0], timings[2]], 1, 3)).toBeNull()
    expect(clipDuration([timings[0], { ...timings[1], fromMs: 20000 }], 1, 2)).toBeNull()
    expect(clipDuration([{ ...timings[0], toMs: 1000 }], 1, 1)).toBeNull()
  })

  it("does not offer an end verse when a single verse exceeds the limit", () => {
    expect(maxEndVerse([{ verseNumber: 1, fromMs: 0, toMs: 150001 }], 1, 1)).toBeNull()
  })
})
