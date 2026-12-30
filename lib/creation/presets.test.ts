import { describe, expect, it } from "vitest"
import {
  BUILTIN_STYLES,
  MAX_PRESETS,
  PRESET_STORAGE_KEY,
  readPresets,
  snapshotPreset,
  writePresets,
  type StylePreset,
} from "./presets"
import { DEFAULT_TEXT, DEFAULT_VIDEO } from "./types"

function memoryStorage(initial?: string) {
  let value = initial ?? "[]"
  return {
    storage: {
      getItem: (key: string) => (key === PRESET_STORAGE_KEY ? value : null),
      setItem: (key: string, next: string) => {
        if (key === PRESET_STORAGE_KEY) value = next
      },
    },
    values: () => JSON.parse(value) as StylePreset[],
  }
}

describe("style presets", () => {
  it("stores style only and never stores background media or recitation", () => {
    const preset = snapshotPreset(
      "أسلوبي",
      { ...DEFAULT_VIDEO, assetId: "image-islamic-dark_mushaf" },
      { ...DEFAULT_TEXT, font: "amiri", weight: 700 },
      "preset-1"
    )
    expect(preset.id).toBe("preset-1")
    expect(preset.video).not.toHaveProperty("assetId")
    expect(preset.text.weight).toBe(400)
    expect(JSON.stringify(preset)).not.toContain("assetId")
    expect(JSON.stringify(preset)).not.toContain("image-islamic-dark_mushaf")
  })

  it("round-trips valid presets and enforces the maximum count", () => {
    const { storage, values } = memoryStorage()
    const presets = Array.from({ length: MAX_PRESETS }, (_, index) =>
      snapshotPreset(
        `قالب ${index}`,
        DEFAULT_VIDEO,
        DEFAULT_TEXT,
        `id-${index}`
      )
    )
    writePresets(storage, presets)
    expect(readPresets(storage).map((item) => item.id)).toEqual([
      "id-0",
      "id-1",
      "id-2",
    ])
    expect(values()).toHaveLength(MAX_PRESETS)
    expect(() =>
      writePresets(storage, [
        ...presets,
        snapshotPreset("زائد", DEFAULT_VIDEO, DEFAULT_TEXT, "id-3"),
      ])
    ).toThrow()
  })

  it("ignores corrupted, duplicate or invalid stored presets", () => {
    const valid = snapshotPreset("سليم", DEFAULT_VIDEO, DEFAULT_TEXT, "ok")
    const invalid = { ...valid, id: "bad", video: { ...valid.video, blur: 99 } }
    const { storage } = memoryStorage(
      JSON.stringify([valid, valid, invalid, { name: "قديم" }])
    )
    expect(readPresets(storage)).toEqual([valid])
    expect(readPresets(memoryStorage("{not-json").storage)).toEqual([])
  })

  it("provides built-in styles that do not touch media or dimensions", () => {
    expect(BUILTIN_STYLES).toHaveLength(3)
    for (const style of BUILTIN_STYLES) {
      expect(style.video).not.toHaveProperty("assetId")
      expect(style.video).not.toHaveProperty("ratio")
      expect(style.text.font).toBeTruthy()
    }
  })
})
