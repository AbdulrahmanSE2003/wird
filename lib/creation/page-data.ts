import "server-only"
import { requireRecitation } from "@/components/creation/require-recitation"
import { loadCreationRecitation } from "./recitation"

type Query = { reciterId?: string; chapterId?: string; from?: string; to?: string }
export async function getCreationPageData(searchParams: Promise<Query>) {
  await requireRecitation(searchParams)
  const params = await searchParams
  try {
    return await loadCreationRecitation(Number(params.reciterId), Number(params.chapterId), Number(params.from), Number(params.to))
  } catch (error) {
    console.warn("Could not load creation recitation", error instanceof Error ? error.message : "unknown error")
    return null
  }
}
