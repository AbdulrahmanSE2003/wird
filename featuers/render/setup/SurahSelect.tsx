// SurahSelect.tsx
import { getChapters } from "@/lib/api/quran"
import { SurahSelectClient } from "./SurahSelectClient"

type SurahSelectProps = {
  reciterId?: string
  selectedChapterId?: string
}

export async function SurahSelect({
  reciterId,
  selectedChapterId,
}: SurahSelectProps) {
  const chapters = await getChapters(reciterId ? { reciterId } : undefined)

  return (
    <SurahSelectClient
      chapters={chapters}
      selectedChapterId={selectedChapterId}
    />
  )
}
