import { beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
  getReciters: vi.fn(),
  getChapters: vi.fn(),
  getVerseTimings: vi.fn(),
  redirect: vi.fn((url: string): never => { throw new Error(`redirect:${url}`) }),
}))
vi.mock("server-only", () => ({}))
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }))
vi.mock("@/lib/quran/server-queries", () => mocks)

import { requireRecitation } from "./require-recitation"

describe("workspace recitation guard", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.getReciters.mockResolvedValue([{ chapterReciterId: 2 }])
    mocks.getChapters.mockResolvedValue([{ id: 2, versesCount: 2, audioUrl: "https://example.com/audio.mp3" }])
    mocks.getVerseTimings.mockResolvedValue([
      { verseNumber: 1, fromMs: 0, toMs: 50000 },
      { verseNumber: 2, fromMs: 50000, toMs: 150000 },
    ])
  })

  it("allows a complete range of exactly 150 seconds", async () => {
    await expect(requireRecitation(Promise.resolve({ reciterId: "2", chapterId: "2", from: "1", to: "2" }))).resolves.toBeUndefined()
    expect(mocks.redirect).not.toHaveBeenCalled()
  })

  it("redirects invalid or missing timing data to recitation", async () => {
    mocks.getVerseTimings.mockResolvedValue([{ verseNumber: 1, fromMs: 0, toMs: 150001 }])
    await expect(requireRecitation(Promise.resolve({ reciterId: "2", chapterId: "2", from: "1", to: "1" }))).rejects.toThrow("redirect:/create/recitation")
    await expect(requireRecitation(Promise.resolve({}))).rejects.toThrow("redirect:/create/recitation")
  })
})
