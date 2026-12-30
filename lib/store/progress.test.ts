import { afterEach, describe, expect, it, vi } from "vitest"
vi.stubGlobal("window", {
  localStorage: {
    getItem: vi.fn(() => null),
    setItem: vi.fn(),
    removeItem: vi.fn(),
  },
})
const {
  useProgressStore,
  clearCompletedProgress,
  createExpiringStateStorage,
  PROGRESS_TTL_MS,
} = await import("./progress")

describe("saved recitation progress", () => {
  afterEach(() =>
    useProgressStore.setState({
      selection: null,
      recitationReady: false,
      hydrated: false,
    })
  )

  it("invalidates readiness when a selection changes", () => {
    const selection = { reciterId: "2", chapterId: "2", from: 1, to: 3 }
    useProgressStore.getState().saveSelection(selection)
    useProgressStore.getState().setRecitationReady(true)
    useProgressStore.getState().saveSelection({ ...selection })
    expect(useProgressStore.getState().recitationReady).toBe(true)
    useProgressStore.getState().saveSelection({ ...selection, to: 4 })
    expect(useProgressStore.getState().recitationReady).toBe(false)
  })

  it("clears the saved creation and resets its in-memory values after completion", () => {
    const oldStorage = useProgressStore.persist.getOptions().storage
    const removeItem = vi.fn()
    useProgressStore.persist.setOptions({
      storage: {
        getItem: vi.fn(() => null),
        setItem: vi.fn(),
        removeItem,
      } as unknown as NonNullable<typeof oldStorage>,
    })
    try {
      useProgressStore
        .getState()
        .saveSelection({ reciterId: "2", chapterId: "2", from: 1, to: 3 })
      useProgressStore.getState().setVideo({ ratio: "1:1" })
      useProgressStore.getState().setRecitationReady(true)
      clearCompletedProgress()
      expect(useProgressStore.getState().selection).toBeNull()
      expect(useProgressStore.getState().recitationReady).toBe(false)
      expect(useProgressStore.getState().video.ratio).toBe("9:16")
      expect(removeItem).toHaveBeenCalledWith("wird-progress-v1")
    } finally {
      useProgressStore.persist.setOptions({ storage: oldStorage })
    }
  })

  it("keeps uploaded images out of storage and revokes them on replacement, library selection and completion", () => {
    const oldStorage = useProgressStore.persist.getOptions().storage
    const setItem = vi.fn()
    const revoke = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {})
    useProgressStore.persist.setOptions({
      storage: {
        getItem: vi.fn(() => null),
        setItem,
        removeItem: vi.fn(),
      } as unknown as NonNullable<typeof oldStorage>,
    })
    try {
      useProgressStore
        .getState()
        .setLocalImage({ url: "blob:first", mimeType: "image/png" })
      const saved = JSON.stringify(setItem.mock.calls.at(-1))
      expect(saved).not.toContain("blob:first")
      expect(saved).not.toContain("local-image")
      expect(useProgressStore.getState().video.assetId).toBe("local-image")
      const merge = useProgressStore.persist.getOptions().merge!
      const current = useProgressStore.getState()
      expect(
        merge({ video: { assetId: "image-islamic-dark_mushaf" } }, current)
          .video.assetId
      ).toBe("local-image")
      useProgressStore
        .getState()
        .setLocalImage({ url: "blob:second", mimeType: "image/jpeg" })
      expect(revoke).toHaveBeenCalledWith("blob:first")
      useProgressStore
        .getState()
        .setVideo({ assetId: "image-islamic-dark_mushaf" })
      expect(revoke).toHaveBeenCalledWith("blob:second")
      expect(useProgressStore.getState().localImage).toBeNull()
      useProgressStore
        .getState()
        .setLocalImage({ url: "blob:third", mimeType: "image/webp" })
      clearCompletedProgress()
      expect(revoke).toHaveBeenCalledWith("blob:third")
      expect(useProgressStore.getState().localImage).toBeNull()
    } finally {
      useProgressStore.persist.setOptions({ storage: oldStorage })
      revoke.mockRestore()
    }
  })

  it("keeps tafsir in memory only and clears it when the selection changes", () => {
    const oldStorage = useProgressStore.persist.getOptions().storage
    const setItem = vi.fn()
    useProgressStore.persist.setOptions({
      storage: {
        getItem: vi.fn(() => null),
        setItem,
        removeItem: vi.fn(),
      } as unknown as NonNullable<typeof oldStorage>,
    })
    try {
      useProgressStore
        .getState()
        .saveSelection({ reciterId: "2", chapterId: "1", from: 1, to: 1 })
      useProgressStore.getState().setTafsir({
        chapterId: 1,
        from: 1,
        to: 1,
        resourceId: 16,
        name: "التفسير الميسر",
        verses: [{ verseNumber: 1, text: "نص التفسير" }],
      })
      useProgressStore.getState().setText({ tafsirEnabled: true })
      const saved = JSON.stringify(setItem.mock.calls.at(-1))
      expect(saved).not.toContain("نص التفسير")
      expect(saved).toContain('"tafsirEnabled":false')
      useProgressStore.getState().setRecitationReady(true)
      useProgressStore
        .getState()
        .saveSelection({ reciterId: "3", chapterId: "1", from: 1, to: 1 })
      expect(useProgressStore.getState().tafsir?.verses[0].text).toBe(
        "نص التفسير"
      )
      expect(useProgressStore.getState().text.tafsirEnabled).toBe(true)
      expect(useProgressStore.getState().recitationReady).toBe(false)
      useProgressStore
        .getState()
        .saveSelection({ reciterId: "2", chapterId: "1", from: 1, to: 2 })
      expect(useProgressStore.getState().tafsir).toBeNull()
      expect(useProgressStore.getState().text.tafsirEnabled).toBe(false)
    } finally {
      useProgressStore.getState().reset()
      useProgressStore.persist.setOptions({ storage: oldStorage })
    }
  })

  it("replaces deleted backgrounds and keeps other saved editing choices", async () => {
    const oldStorage = useProgressStore.persist.getOptions().storage
    useProgressStore.persist.setOptions({
      storage: {
        getItem: vi.fn(() => ({
          state: {
            video: { assetId: "green-forest", ratio: "1:1", start: 2, end: 9 },
          },
          version: 0,
        })),
        setItem: vi.fn(),
        removeItem: vi.fn(),
      } as unknown as NonNullable<typeof oldStorage>,
    })
    try {
      await useProgressStore.persist.rehydrate()
      expect(useProgressStore.getState().video.assetId).toBe(
        "image-islamic-dark_mushaf"
      )
      expect(useProgressStore.getState().video.ratio).toBe("1:1")
      expect(useProgressStore.getState().video).not.toHaveProperty("start")
      expect(useProgressStore.getState().video).not.toHaveProperty("end")
    } finally {
      useProgressStore.persist.setOptions({ storage: oldStorage })
    }
  })
  it("keeps old selections for videos that moved to the new folder", async () => {
    const oldStorage = useProgressStore.persist.getOptions().storage
    useProgressStore.persist.setOptions({
      storage: {
        getItem: vi.fn(() => ({
          state: { video: { assetId: "cloudy-mountain", start: 0, end: 100 } },
          version: 0,
        })),
        setItem: vi.fn(),
        removeItem: vi.fn(),
      } as unknown as NonNullable<typeof oldStorage>,
    })
    try {
      await useProgressStore.persist.rehydrate()
      expect(useProgressStore.getState().video.assetId).toBe(
        "video-peace-cloudy_mountain"
      )
      expect(useProgressStore.getState().video).not.toHaveProperty("start")
      expect(useProgressStore.getState().video).not.toHaveProperty("end")
    } finally {
      useProgressStore.persist.setOptions({ storage: oldStorage })
    }
  })

  it("restores a legacy selection without restoring the old independent step", async () => {
    const selection = { reciterId: "2", chapterId: "10", from: 3, to: 4 }
    const oldStorage = useProgressStore.persist.getOptions().storage
    useProgressStore.persist.setOptions({
      storage: {
        getItem: vi.fn(() => ({ state: { selection, step: 2 }, version: 0 })),
        setItem: vi.fn(),
        removeItem: vi.fn(),
      } as unknown as NonNullable<typeof oldStorage>,
    })
    try {
      await useProgressStore.persist.rehydrate()
      expect(useProgressStore.getState().selection).toEqual(selection)
      expect(useProgressStore.getState().recitationReady).toBe(false)
      expect("step" in useProgressStore.getState()).toBe(false)
    } finally {
      useProgressStore.persist.setOptions({ storage: oldStorage })
    }
  })

  it("expires saved progress after two hours of inactivity and renews on edit", () => {
    const data = new Map<string, string>()
    let now = 1_000_000
    const storage = createExpiringStateStorage(
      {
        getItem: (key) => data.get(key) ?? null,
        setItem: (key, value) => {
          data.set(key, value)
        },
        removeItem: (key) => {
          data.delete(key)
        },
      },
      PROGRESS_TTL_MS,
      () => now
    )
    const key = "wird-progress-v1"
    const payload = JSON.stringify({
      state: { selection: { reciterId: "2", chapterId: "1", from: 1, to: 1 } },
      version: 0,
    })
    storage.setItem(key, payload)
    const saved = JSON.parse(data.get(key)!) as {
      expiresAt: number
      savedAt: number
    }
    expect(saved.savedAt).toBe(now)
    expect(saved.expiresAt).toBe(now + PROGRESS_TTL_MS)
    expect(PROGRESS_TTL_MS).toBe(2 * 60 * 60 * 1000)

    now += PROGRESS_TTL_MS - 1
    expect(storage.getItem(key)).not.toBeNull()

    // Any edit renews the two-hour window.
    storage.setItem(key, payload)
    expect(
      (JSON.parse(data.get(key)!) as { expiresAt: number }).expiresAt
    ).toBe(now + PROGRESS_TTL_MS)

    now += PROGRESS_TTL_MS
    expect(storage.getItem(key)).toBeNull()
    expect(data.has(key)).toBe(false)
  })
})
