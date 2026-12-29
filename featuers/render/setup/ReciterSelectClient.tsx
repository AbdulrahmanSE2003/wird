"use client"

import { useCallback, useMemo } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Users } from "lucide-react"
import { EmptyState } from "@/components/shared/EmptyState"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Reciter } from "@/lib/api/types"
import { useSetupNavigation } from "./SetupNavigation"
import { useProgressStore } from "@/lib/store/progress"

type ReciterSelectClientProps = {
  reciters: Reciter[]
  selectedReciterId?: string
}

export function ReciterSelectClient({
  reciters,
  selectedReciterId,
}: ReciterSelectClientProps) {
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()
  const { navigate } = useSetupNavigation()

  const selectedId = searchParams.get("reciterId") ?? selectedReciterId

  const items = useMemo(
    () =>
      reciters.map((reciter, index) => ({
        value: String(reciter.chapterReciterId ?? index),
        label:
          reciter.nameArabic ?? reciter.nameEnglish ?? `قارئ #${index + 1}`,
      })),
    [reciters]
  )

  const handleSelect = useCallback(
    (value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      params.set("reciterId", value)
      const current = useProgressStore.getState().selection
      const chapterId = params.get("chapterId") ?? ""
      useProgressStore.getState().saveSelection({
        reciterId: value,
        chapterId,
        from:
          Number(params.get("from")) ||
          (current?.chapterId === chapterId ? current.from : 1),
        to:
          Number(params.get("to")) ||
          (current?.chapterId === chapterId ? current.to : 4),
      })
      navigate("reciter", () => router.push(`${pathname}?${params.toString()}`))
    },
    [searchParams, pathname, router, navigate]
  )

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="reciter-select">القارئ</Label>
      <Select value={selectedId} onValueChange={handleSelect}>
        <SelectTrigger id="reciter-select" className="w-full">
          <SelectValue placeholder="ابحث بإسم القارئ..." />
        </SelectTrigger>
        <SelectContent className="w-full max-w-88">
          <SelectGroup>
            {items.length ? (
              items.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))
            ) : (
              <EmptyState
                icon={<Users className="h-4 w-4" aria-hidden="true" />}
                title="لا يوجد قراء متاحون حالياً"
              />
            )}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  )
}
