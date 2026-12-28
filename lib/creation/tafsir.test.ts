import { describe, expect, it } from "vitest"
import { matchesTafsir } from "./tafsir"
import type { RecitationData, TafsirData } from "./types"

const recitation = {
  chapterId: 2,
  from: 3,
  to: 4,
  verses: [{ verseNumber: 3 }, { verseNumber: 4 }],
} as RecitationData
const tafsir: TafsirData = {
  chapterId: 2,
  from: 3,
  to: 4,
  resourceId: 16,
  name: "التفسير الميسر",
  verses: [
    { verseNumber: 3, text: "تفسير أول" },
    { verseNumber: 4, text: "تفسير ثان" },
  ],
}

describe("tafsir selection", () => {
  it("accepts a complete interpretation for exactly the selected verses", () => {
    expect(matchesTafsir(tafsir, recitation)).toBe(true)
    expect(matchesTafsir({ ...tafsir, chapterId: 3 }, recitation)).toBe(false)
    expect(
      matchesTafsir(
        { ...tafsir, verses: tafsir.verses.slice(0, 1) },
        recitation
      )
    ).toBe(false)
    expect(
      matchesTafsir(
        { ...tafsir, verses: [...tafsir.verses].reverse() },
        recitation
      )
    ).toBe(false)
    expect(
      matchesTafsir(
        {
          ...tafsir,
          verses: [{ verseNumber: 3, text: " " }, tafsir.verses[1]],
        },
        recitation
      )
    ).toBe(false)
  })
})
