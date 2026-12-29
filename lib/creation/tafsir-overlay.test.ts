import { describe, expect, it, vi } from "vitest"
import { drawOverlay } from "./overlay"
import { DEFAULT_TEXT } from "./types"

function canvasWithTextSpy() {
  const fillText = vi.fn()
  const ctx = {
    clearRect: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
    fillRect: vi.fn(),
    fillText,
    measureText: (text: string) => ({ width: text.length * 7 }),
  }
  return {
    canvas: {
      width: 720,
      height: 1280,
      getContext: () => ctx,
    } as unknown as HTMLCanvasElement,
    fillText,
  }
}

describe("tafsir layout", () => {
  it("renders all interpretation words without a title alongside the verse", () => {
    const { canvas, fillText } = canvasWithTextSpy()
    const tafsir = "هذا تفسير كامل لكل كلمة في الآية المختارة"
    drawOverlay(
      canvas,
      "نص الآية",
      { ...DEFAULT_TEXT, watermark: false },
      undefined,
      1,
      { tafsir }
    )
    const rendered = fillText.mock.calls.map((call) => call[0])
    expect(rendered[0]).toBe("نص الآية")
    expect(rendered.slice(1).join(" ")).toBe(tafsir)
    expect(rendered).not.toContain("التفسير الميسر")
  })
  it("adds optional Quranic brackets around the verse, not the interpretation", () => {
    const { canvas, fillText } = canvasWithTextSpy()
    drawOverlay(
      canvas,
      "نص الآية",
      { ...DEFAULT_TEXT, verseBrackets: true, watermark: false },
      undefined,
      1,
      { tafsir: "نص التفسير" }
    )
    const rendered = fillText.mock.calls.map((call) => call[0])
    expect(rendered[0]).toBe("﴿\u202fنص الآية\u202f﴾")
    expect(rendered.slice(1).join(" ")).toBe("نص التفسير")
  })
  it("moves the verse between top and center while anchoring interpretation at the bottom", () => {
    const top = canvasWithTextSpy()
    const center = canvasWithTextSpy()
    const options = { tafsir: "تفسير قصير", reserveBottomWatermark: true }
    drawOverlay(
      top.canvas,
      "نص الآية",
      { ...DEFAULT_TEXT, position: "top", watermark: false },
      undefined,
      1,
      options
    )
    drawOverlay(
      center.canvas,
      "نص الآية",
      { ...DEFAULT_TEXT, position: "center", watermark: false },
      undefined,
      1,
      options
    )
    expect(center.fillText.mock.calls[0][2]).toBeGreaterThan(
      top.fillText.mock.calls[0][2]
    )
    expect(center.fillText.mock.calls[1][2]).toBe(top.fillText.mock.calls[1][2])
    expect(center.fillText.mock.calls[1][2]).toBeGreaterThan(
      center.fillText.mock.calls[0][2]
    )
  })
  it("applies independent interpretation colors, opacity, and background toggle", () => {
    const records: Array<{ kind: string; style: unknown; alpha: number }> = []
    const ctx = {
      fillStyle: "",
      globalAlpha: 1,
      clearRect: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      translate: vi.fn(),
      scale: vi.fn(),
      measureText: (text: string) => ({ width: text.length * 7 }),
      fillRect: vi.fn(() =>
        records.push({
          kind: "background",
          style: ctx.fillStyle,
          alpha: ctx.globalAlpha,
        })
      ),
      fillText: vi.fn((text: string) =>
        records.push({
          kind: text,
          style: ctx.fillStyle,
          alpha: ctx.globalAlpha,
        })
      ),
    }
    const canvas = {
      width: 720,
      height: 1280,
      getContext: () => ctx,
    } as unknown as HTMLCanvasElement
    const settings = {
      ...DEFAULT_TEXT,
      background: false,
      watermark: false,
      tafsirColor: "#123456",
      tafsirBackgroundColor: "#654321",
      tafsirBackgroundOpacity: 40,
    }
    drawOverlay(canvas, "آية", settings, undefined, 1, { tafsir: "تفسير" })
    expect(records).toContainEqual({
      kind: "background",
      style: "#654321",
      alpha: 0.4,
    })
    expect(records.find((entry) => entry.kind === "تفسير")?.style).toBe(
      "#123456"
    )
    records.length = 0
    drawOverlay(
      canvas,
      "آية",
      { ...settings, tafsirBackground: false },
      undefined,
      1,
      { tafsir: "تفسير" }
    )
    expect(records.some((entry) => entry.kind === "background")).toBe(false)
  })
  it("rejects interpretation that does not fit rather than silently cutting it", () => {
    const { canvas } = canvasWithTextSpy()
    expect(() =>
      drawOverlay(
        canvas,
        "نص الآية",
        { ...DEFAULT_TEXT, watermark: false },
        undefined,
        1,
        { tafsir: "تفسير ".repeat(2000) }
      )
    ).toThrow("التفسير طويل")
  })
})
