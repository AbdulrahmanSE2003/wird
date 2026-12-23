import api from "@/lib/api/client"
import type {
  GetChaptersQuery,
  RecitationsResponse,
} from "@/lib/api/types"
import {
  mapReciter,
  type Reciter,
} from "@/lib/api/types/reciter"
import { VerseRangePayload } from "./verses"
import { getChaptersForReciter, getSupportedReciters } from "../quran/queries"

/**
 * Fetch the list of supported reciters from the Next.js API route.
 * Maps the raw snake_case API response to camelCase frontend types.
 * Throws on HTTP errors so callers can handle them with try/catch.
 */
export async function getReciters(): Promise<Reciter[]> {
  const rawReciters = await getSupportedReciters() // direct DB call, no HTTP
  return rawReciters.map(mapReciter)
}

export async function getChapters(query?: GetChaptersQuery) {
  if (!query?.reciterId) return []
  const id = typeof query.reciterId === "string" ? Number(query.reciterId) : query.reciterId
  return getChaptersForReciter(id) // direct DB call
}

/**
 * Fetch recitation metadata for a specific reciter and chapter.
 * Optionally accepts a verse range to include timestamp/segment data.
 * Returns null if the recitation is not available for this reciter/chapter.
 * Throws on HTTP errors so callers can handle them with try/catch.
 */
export async function getRecitations({
  reciterId,
  chapterId,
  from,
  to,
}: {
  reciterId: number
  chapterId: number
  from?: number
  to?: number
}): Promise<RecitationsResponse["data"] | null> {
  const params = new URLSearchParams()
  params.set("reciterId", String(reciterId))
  params.set("chapterId", String(chapterId))
  if (from !== undefined) params.set("from", String(from))
  if (to !== undefined) params.set("to", String(to))

  const response = await api.get<RecitationsResponse>(
    `/recitations?${params.toString()}`
  )
  return response.data.data ?? null
}

export async function getQuranVerses(params: {
  chapterId: number
  from: number
  to: number
}) {
  const response = await api.get<{ data: VerseRangePayload }>("/quran/verses", {
    params,
  })
  return response.data.data
}
