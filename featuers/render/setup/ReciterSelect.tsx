"use client"

import { useCallback, useMemo } from "react"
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
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { EmptyState } from "@/components/shared/EmptyState"
import { Users } from "lucide-react"

export function ReciterSelect({ reciters }: { reciters: Reciter[] }) {
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()

  const selectedId = searchParams.get("reciterId") ?? undefined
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
      router.push(`${pathname}?${params.toString()}`)
    },
    [searchParams, pathname, router]
  )

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="reciter-select">القارئ</Label>
      <Select value={selectedId} onValueChange={handleSelect}>
        <SelectTrigger id="reciter-select" className="w-full">
          <SelectValue placeholder="ابحث بإسم القارئ..." />
        </SelectTrigger>
        <SelectContent align="end" alignOffset={16} className="w-full max-w-88">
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
