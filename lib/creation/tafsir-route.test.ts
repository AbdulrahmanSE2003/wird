import { beforeEach, describe, expect, it, vi } from "vitest"
import { NextRequest } from "next/server"

const fetchMock = vi.hoisted(() => vi.fn())
vi.mock("@/lib/quran-foundation/client", () => ({ qfFetch: fetchMock }))
import { GET } from "@/app/api/tafsir/route"

const request = (query: string) =>
  new NextRequest(`http://localhost/api/tafsir?${query}`)

describe("tafsir endpoint", () => {
  beforeEach(() => fetchMock.mockReset())
  it("fetches the requested verses with the tafsir scope", async () => {
    fetchMock.mockResolvedValue({
      data: {
        verses: [
          {
            verse_key: "1:1",
            tafsirs: [{ resource_id: 16, text: "تفسير أول" }],
          },
          {
            verse_key: "1:2",
            tafsirs: [{ resource_id: 16, text: "تفسير ثان" }],
          },
        ],
      },
    })
    const response = await GET(request("chapter=1&from=1&to=2"))
    expect(response.status).toBe(200)
    const { data } = await response.json()
    expect(data.verses).toEqual([
      { verseNumber: 1, html: "تفسير أول" },
      { verseNumber: 2, html: "تفسير ثان" },
    ])
    expect(fetchMock.mock.calls[0][1].scopes).toContain("content.tafsirs.read")
  })
  it("refuses invalid ranges and incomplete or incorrectly matched source data", async () => {
    expect((await GET(request("chapter=999&from=1&to=2"))).status).toBe(400)
    expect(fetchMock).not.toHaveBeenCalled()
    fetchMock.mockResolvedValue({
      data: {
        verses: [
          { verse_key: "2:1", tafsirs: [{ resource_id: 16, text: "x" }] },
        ],
      },
    })
    const spy = vi.spyOn(console, "error").mockImplementation(() => {})
    try {
      expect((await GET(request("chapter=1&from=1&to=1"))).status).toBe(503)
    } finally {
      spy.mockRestore()
    }
  })
})
