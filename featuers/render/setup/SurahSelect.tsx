import { EmptyState } from "@/components/shared/EmptyState"
import type { Chapter, ChapterWithAudio } from "@/lib/api/types"
import { SurahSelectClient } from "./SurahSelectClient"

type SurahSelectProps = {
  reciterId?: string
  chapters: Chapter[] | ChapterWithAudio[]
  selectedChapterId?: string
}

export function SurahSelect({
  reciterId,
  chapters,
  selectedChapterId,
}: SurahSelectProps) {
  if (!reciterId) return <EmptyState title="اختر قارئ أولاً" size="sm" />

  return (
    <SurahSelectClient
      chapters={chapters}
      selectedChapterId={selectedChapterId}
    />
  )
}