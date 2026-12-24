import { afterEach, describe, expect, it, vi } from "vitest"
vi.stubGlobal("window", {
  localStorage: {
    getItem: vi.fn(() => null),
    setItem: vi.fn(),
    removeItem: vi.fn(),
  },
})
const { useProgressStore, clearCompletedProgress } = await import("./progress")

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
      expect(useProgressStore.getState().video.start).toBe(0)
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
      expect(useProgressStore.getState().video.end).toBeLessThan(100)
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
})
