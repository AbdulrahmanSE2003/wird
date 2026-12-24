import { existsSync, readdirSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { MEDIA_ASSETS, MEDIA_CATEGORIES, getAsset } from "./assets"
import { DEFAULT_VIDEO } from "./types"

function filesIn(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(folder, entry.name)
    return entry.isDirectory() ? filesIn(full) : [full]
  })
}

describe("background library", () => {
  it("contains each new image and video exactly once with valid local paths", () => {
    const root = path.join(process.cwd(), "public")
    const actual = ["images", "videos"]
      .flatMap((type) => filesIn(path.join(root, "assets", type)))
      .sort()
    const listed = MEDIA_ASSETS.map((item) => path.join(root, item.src)).sort()
    expect(listed).toEqual(actual)
    expect(new Set(MEDIA_ASSETS.map((item) => item.id)).size).toBe(
      MEDIA_ASSETS.length
    )
    expect(
      MEDIA_ASSETS.every(
        (item) =>
          existsSync(path.join(root, item.src)) &&
          MEDIA_CATEGORIES[item.category] &&
          /[\u0600-\u06ff]/.test(item.label)
      )
    ).toBe(true)
    expect(
      MEDIA_ASSETS.filter((item) => item.type === "video").every(
        (item) => Number.isFinite(item.duration) && (item.duration ?? 0) > 0
      )
    ).toBe(true)
    expect(getAsset(DEFAULT_VIDEO.assetId)?.type).toBe("image")
  })
})
