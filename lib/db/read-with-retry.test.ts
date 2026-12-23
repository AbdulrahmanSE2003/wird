import { describe, expect, it, vi } from "vitest"
import { readWithRetry } from "./read-with-retry"

describe("readWithRetry", () => {
  it("retries a temporary DNS failure and returns the result", async () => {
    const error = { sourceError: { cause: { code: "EAI_AGAIN" } } }
    const read = vi.fn().mockRejectedValueOnce(error).mockResolvedValueOnce(["reader"])
    await expect(readWithRetry(read)).resolves.toEqual(["reader"])
    expect(read).toHaveBeenCalledTimes(2)
  })

  it("does not retry database errors", async () => {
    const error = { code: "42P01" }
    const read = vi.fn().mockRejectedValue(error)
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    await expect(readWithRetry(read)).rejects.toBe(error)
    expect(read).toHaveBeenCalledTimes(1)
    warn.mockRestore()
  })
})
