import { describe, expect, it } from "vitest"
import { outputCrf, outputResolution, type RecitationData } from "./types"
import { creationFilename } from "./filename"

describe("export options", () => {
  it("offers an even, smaller output while preserving the aspect ratio", () => {
    expect(outputResolution("9:16", "quick")).toEqual({
      width: 540,
      height: 960,
    })
    expect(outputResolution("16:9", "quick")).toEqual({
      width: 960,
      height: 540,
    })
    expect(outputResolution("1:1", "standard")).toEqual({
      width: 720,
      height: 720,
    })
    expect(outputResolution("9:16", "balanced")).toEqual({
      width: 630,
      height: 1120,
    })
    expect(outputResolution("16:9", "balanced")).toEqual({
      width: 1120,
      height: 630,
    })
    expect(outputCrf("small")).toBeGreaterThan(outputCrf("balanced"))
    expect(outputCrf("detail")).toBeLessThan(outputCrf("balanced"))
  })
  it("names the download using the selected surah, reader and verses", () => {
    const recitation = {
      chapterName: "التوبة",
      reciterName: "القارئ",
      from: 3,
      to: 5,
    } as RecitationData
    expect(creationFilename(recitation)).toBe(
      "سورة التوبة - منصة ورد - القارئ - الآيات 3-5.mp4"
    )
    expect(
      creationFilename({ ...recitation, reciterName: "اسم/قارئ" })
    ).toContain("اسم-قارئ")
  })
})
