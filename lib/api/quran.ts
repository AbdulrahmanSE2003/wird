import api from "@/lib/api/client"
import type {
  Chapter,
  ChaptersResponse,
  ChapterWithAudio,
  GetChaptersQuery,
  RecitationsResponse,
  RecitersResponse,
} from "@/lib/api/types"
import {
  mapReciter,
  type RawReciter,
  type Reciter,
} from "@/lib/api/types/reciter"

/**
 * Fetch the list of supported reciters from the Next.js API route.
 * Maps the raw snake_case API response to camelCase frontend types.
 * Throws on HTTP errors so callers can handle them with try/catch.
 */
export async function getReciters(): Promise<Reciter[]> {
  const response = await api.get<RecitersResponse>("/reciters")
  const rawReciters: RawReciter[] = response.data.data
  return rawReciters.map(mapReciter)
}

export async function getChapters(
  query?: GetChaptersQuery
): Promise<Chapter[] | ChapterWithAudio[]> {
  const response = await api.get<ChaptersResponse>("/chapters", {
    params: query?.reciterId ? { reciterId: String(query.reciterId) } : undefined,
  })

  return Array.isArray(response.data.data) ? response.data.data : []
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
