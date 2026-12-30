// SurahSelectClient.tsx
"use client"

import { useCallback, useMemo } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { BookOpen } from "lucide-react"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { EmptyState } from "@/components/shared/EmptyState"
import { formatNumber } from "@/lib/format"
import type { Chapter, ChapterWithAudio } from "@/lib/api/types"
import { useSetupNavigation } from "./SetupNavigation"
import { useProgressStore } from "@/lib/store/progress"

type SurahSelectClientProps = {
  chapters: Array<Chapter | ChapterWithAudio>
  selectedChapterId?: string
}

export function SurahSelectClient({
  chapters,
  selectedChapterId,
}: SurahSelectClientProps) {
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()
  const { navigate } = useSetupNavigation()

  const items = useMemo(
    () =>
      chapters.map((chapter) => ({
        value: String(chapter.chapterNumber),
        label: `${formatNumber(chapter.chapterNumber)}. ${chapter.nameArabic}`,
        versesCount: chapter.versesCount,
      })),
    [chapters]
  )

  const currentValue = useMemo(() => {
    const raw = selectedChapterId ?? searchParams.get("chapterId")
    if (!raw) return undefined
    return items.some((item) => item.value === raw) ? raw : undefined
  }, [items, searchParams, selectedChapterId])

  const handleSelect = useCallback(
    (value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      params.set("chapterId", value)
      params.delete("from")
      params.delete("to")
      const reciterId = params.get("reciterId")
      if (reciterId)
        useProgressStore
          .getState()
          .saveSelection({ reciterId, chapterId: value, from: 1, to: 1 })
      navigate("chapter", () => router.push(`${pathname}?${params.toString()}`))
    },
    [pathname, router, searchParams, navigate]
  )

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="surah-select">السورة</Label>
      <Select value={currentValue} onValueChange={handleSelect}>
        <SelectTrigger id="surah-select" className="w-full">
          <SelectValue placeholder="اختر اسم السورة..." />
        </SelectTrigger>
        <SelectContent className="h-88 w-full max-w-88">
          <SelectGroup>
            {items.length ? (
              items.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  <div className="flex w-full items-center justify-between gap-3">
                    <span>{item.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {formatNumber(item.versesCount)} آية
                    </span>
                  </div>
                </SelectItem>
              ))
            ) : (
              <EmptyState
                icon={<BookOpen className="h-4 w-4" aria-hidden="true" />}
                title="لا توجد سور متاحة حالياً"
              />
            )}
          </SelectGroup>
        </SelectContent>
      </Select>
      {selectedChapterId && !currentValue && (
        <p role="status" className="text-sm text-muted-foreground">
          السورة المختارة غير متاحة لهذا القارئ، اختر سورة أخرى.
        </p>
      )}
    </div>
  )
}
