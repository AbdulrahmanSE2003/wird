import { afterEach, describe, expect, it, vi } from "vitest"
vi.stubGlobal("window", { localStorage: { getItem: vi.fn(() => null), setItem: vi.fn(), removeItem: vi.fn() } })
const { useProgressStore } = await import("./progress")

describe("saved recitation progress", () => {
  afterEach(() => useProgressStore.setState({ selection: null, recitationReady: false, hydrated: false }))

  it("invalidates readiness when a selection changes", () => {
    const selection = { reciterId: "2", chapterId: "2", from: 1, to: 3 }
    useProgressStore.getState().saveSelection(selection)
    useProgressStore.getState().setRecitationReady(true)
    useProgressStore.getState().saveSelection({ ...selection })
    expect(useProgressStore.getState().recitationReady).toBe(true)
    useProgressStore.getState().saveSelection({ ...selection, to: 4 })
    expect(useProgressStore.getState().recitationReady).toBe(false)
  })

  it("restores a legacy selection without restoring the old independent step", async () => {
    const selection = { reciterId: "2", chapterId: "10", from: 3, to: 4 }
    const oldStorage = useProgressStore.persist.getOptions().storage
    useProgressStore.persist.setOptions({ storage: {
      getItem: vi.fn(() => ({ state: { selection, step: 2 }, version: 0 })),
      setItem: vi.fn(), removeItem: vi.fn(),
    } as unknown as NonNullable<typeof oldStorage> })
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
