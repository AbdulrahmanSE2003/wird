import { afterEach, describe, expect, it, vi } from "vitest"
import { prepareCompletionSound } from "./completion-sound"

afterEach(() => vi.unstubAllGlobals())

describe("export completion sound", () => {
  it("prepares silently, plays only on success, and releases the audio context", async () => {
    const oscillator = {
      type: "",
      frequency: { value: 0 },
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
      onended: null as (() => void) | null,
    }
    const context = {
      resume: vi.fn().mockResolvedValue(undefined),
      close: vi.fn().mockResolvedValue(undefined),
      state: "running",
      currentTime: 0,
      destination: {},
      createOscillator: () => oscillator,
      createGain: () => ({
        gain: {
          setValueAtTime: vi.fn(),
          linearRampToValueAtTime: vi.fn(),
          exponentialRampToValueAtTime: vi.fn(),
        },
        connect: vi.fn(),
      }),
    }
    vi.stubGlobal("AudioContext", function () {
      return context
    })
    const sound = prepareCompletionSound()!
    expect(oscillator.start).not.toHaveBeenCalled()
    sound.play()
    await Promise.resolve()
    await Promise.resolve()
    expect(oscillator.start).toHaveBeenCalledOnce()
    oscillator.onended?.()
    expect(context.close).toHaveBeenCalledOnce()
  })
  it("does not play if the export was cancelled", async () => {
    const createOscillator = vi.fn()
    const context = {
      resume: vi.fn().mockResolvedValue(undefined),
      close: vi.fn().mockResolvedValue(undefined),
      state: "running",
      createOscillator,
    }
    vi.stubGlobal("AudioContext", function () {
      return context
    })
    const sound = prepareCompletionSound()!
    sound.dispose()
    sound.play()
    await Promise.resolve()
    await Promise.resolve()
    expect(createOscillator).not.toHaveBeenCalled()
    expect(context.close).toHaveBeenCalledOnce()
  })
})
