"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { toast } from "sonner"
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
import { parsePositiveInt } from "@/lib/utils"
import { formatClock, formatNumber } from "@/lib/format"
import {
  clipDuration,
  maxEndVerse,
  MAX_CLIP_DURATION_MS,
  type VerseTiming,
} from "@/lib/quran/clip-duration"
import AudioPreviewPlayer from "./AudioPreviewPlayer"
import { useSetupNavigation } from "./SetupNavigation"
import MenuSkeleton from "@/components/shared/MenuSkeleton"
import { useProgressStore } from "@/lib/store/progress"

type VerseSelectProps = {
  reciterId: string | null
  chapterId: string | null
  versesCount: number | null
  timings: VerseTiming[]
  timingsError: boolean
  audioUrl: string | null
  chapterName: string
  onChange?: (range: { from: number; to: number }) => void
}

export function VerseSelect({
  reciterId,
  chapterId,
  versesCount,
  timings,
  timingsError,
  audioUrl,
  chapterName,
  onChange,
}: VerseSelectProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { scope } = useSetupNavigation()
  const loading = scope !== null
  const hydrated = useProgressStore((state) => state.hydrated)
  const maxVerse = versesCount ?? 1
  const urlFrom = parsePositiveInt(searchParams.get("from"), 1, maxVerse)
  const urlTo = Math.max(
    urlFrom,
    parsePositiveInt(searchParams.get("to"), Math.min(4, maxVerse), maxVerse)
  )
  const [pending, setPending] = useState<{ from: number; to: number } | null>(
    null
  )
  if (pending && pending.from === urlFrom && pending.to === urlTo) {
    setPending(null)
  }
  const from = pending?.from ?? urlFrom
  const maxTo = useMemo(
    () => maxEndVerse(timings, from, maxVerse),
    [timings, from, maxVerse]
  )
  const to =
    maxTo === null
      ? from
      : Math.min(Math.max(from, pending?.to ?? urlTo), maxTo)
  const duration = clipDuration(timings, from, to)
  const singleDuration = clipDuration(timings, from, from)
  const unavailable = timingsError || singleDuration === null
  const tooLong =
    singleDuration !== null && singleDuration > MAX_CLIP_DURATION_MS

  const writeToUrl = useCallback(
    (nextFrom: number, nextTo: number) => {
      const params = new URLSearchParams(searchParams.toString())
      params.set("from", String(nextFrom))
      params.set("to", String(nextTo))
      window.history.replaceState(null, "", `${pathname}?${params.toString()}`)
      onChange?.({ from: nextFrom, to: nextTo })
    },
    [searchParams, pathname, onChange]
  )

  const updateRange = useCallback(
    (nextFrom: number, nextTo: number) => {
      setPending({ from: nextFrom, to: nextTo })
      writeToUrl(nextFrom, nextTo)
    },
    [writeToUrl]
  )

  useEffect(() => {
    const onPopState = () => {
      setPending(null)
    }
    window.addEventListener("popstate", onPopState)
    return () => {
      window.removeEventListener("popstate", onPopState)
    }
  }, [])

  // Correct ranges coming from a shared URL or from a changed reciter/chapter.
  useEffect(() => {
    if (
      !chapterId ||
      !versesCount ||
      pending ||
      maxTo === null ||
      urlTo <= maxTo
    )
      return
    const params = new URLSearchParams(searchParams.toString())
    params.set("from", String(urlFrom))
    params.set("to", String(maxTo))
    window.history.replaceState(null, "", `${pathname}?${params.toString()}`)
    toast.warning("تم تقليل نطاق الآيات حتى لا تتجاوز التلاوة دقيقتين ونصف", {
      id: "verse-duration-limit",
    })
  }, [
    chapterId,
    versesCount,
    pending,
    maxTo,
    urlFrom,
    urlTo,
    searchParams,
    pathname,
  ])

  useEffect(() => {
    if (chapterId && versesCount && timingsError) {
      toast.error("تعذر تحميل توقيتات التلاوة، حاول إعادة تحميل الصفحة", {
        id: "verse-timings-error",
      })
    }
  }, [chapterId, versesCount, timingsError])

  useEffect(() => {
    const valid = Boolean(
      hydrated &&
      !loading &&
      reciterId &&
      chapterId &&
      versesCount &&
      !timingsError &&
      audioUrl &&
      duration !== null &&
      duration <= MAX_CLIP_DURATION_MS
    )
    if (valid && reciterId && chapterId) {
      useProgressStore
        .getState()
        .saveSelection({ reciterId, chapterId, from, to })
    }
    useProgressStore.getState().setRecitationReady(valid)
  }, [
    hydrated,
    loading,
    reciterId,
    chapterId,
    versesCount,
    timingsError,
    audioUrl,
    duration,
    from,
    to,
  ])

  const handleFrom = (value: string) => {
    if (!versesCount) return
    const nextFrom = Number(value)
    const limit = maxEndVerse(timings, nextFrom, versesCount)
    const nextTo =
      limit === null ? nextFrom : Math.min(Math.max(nextFrom, to), limit)
    if (limit === null) {
      const single = clipDuration(timings, nextFrom, nextFrom)
      toast.warning(
        single !== null && single > MAX_CLIP_DURATION_MS
          ? "مدة هذه الآية وحدها تتجاوز دقيقتين ونصف"
          : "توقيت هذه الآية غير متاح",
        { id: "verse-duration-limit" }
      )
    } else if (nextTo < to) {
      toast.warning("تم تقليل نهاية المقطع حتى لا تتجاوز مدته دقيقتين ونصف", {
        id: "verse-duration-limit",
      })
    }
    updateRange(nextFrom, nextTo)
  }

  const formatDuration = (ms: number) => formatClock(Math.ceil(ms / 1000))

  return (
    <div className="space-y-2">
      {loading ? (
        <div role="status" className="grid grid-cols-2 gap-5">
          <MenuSkeleton label="من الآية" />
          <MenuSkeleton label="إلى الآية" />
        </div>
      ) : !chapterId || !versesCount ? (
        <EmptyState title="اختر القارئ والسورة أولاً" size="sm" />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-5">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="verse-from">من الآية</Label>
              <Select value={String(from)} onValueChange={handleFrom}>
                <SelectTrigger id="verse-from" className="w-full">
                  <SelectValue placeholder="اختر الآية" />
                </SelectTrigger>
                <SelectContent className="h-64 w-40" align="start">
                  <SelectGroup>
                    {Array.from({ length: versesCount }, (_, i) => i + 1).map(
                      (verse) => (
                        <SelectItem key={verse} value={String(verse)}>
                          {formatNumber(verse)}
                        </SelectItem>
                      )
                    )}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="verse-to">إلى الآية</Label>
              <Select
                value={maxTo === null ? undefined : String(to)}
                disabled={maxTo === null || timingsError}
                onValueChange={(value) => updateRange(from, Number(value))}
              >
                <SelectTrigger id="verse-to" className="w-full">
                  <SelectValue placeholder="اختر الآية" />
                </SelectTrigger>
                <SelectContent className="h-64 w-40" align="start">
                  <SelectGroup>
                    {Array.from(
                      { length: versesCount - from + 1 },
                      (_, i) => from + i
                    ).map((verse) => (
                      <SelectItem
                        key={verse}
                        value={String(verse)}
                        disabled={maxTo === null || verse > maxTo}
                      >
                        {formatNumber(verse)}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>
          {unavailable ? (
            <p role="status" className="text-sm text-destructive">
              توقيت الآية غير متاح، لا يمكن تحديد مدة المقطع.
            </p>
          ) : tooLong ? (
            <p role="status" className="text-sm text-destructive">
              مدة هذه الآية وحدها تتجاوز دقيقتين ونصف. اختر آية أخرى.
            </p>
          ) : (
            duration !== null && (
              <p className="text-sm text-muted-foreground">
                مدة التلاوة:{" "}
                <span className="font-sans tabular-nums" dir="ltr">
                  {formatDuration(duration)}
                </span>
                {maxTo !== null &&
                  maxTo < versesCount &&
                  ` — التوقيت المتاح ينتهي عند الآية ${formatNumber(maxTo)}.`}{" "}
              </p>
            )
          )}
        </>
      )}
      <AudioPreviewPlayer
        key={`${loading}-${audioUrl}-${chapterId}-${from}-${to}-${timings.find((timing) => timing.verseNumber === from)?.fromMs}-${timings.find((timing) => timing.verseNumber === to)?.toMs}`}
        loading={loading}
        audioUrl={audioUrl}
        chapterName={chapterName}
        from={from}
        to={to}
        startMs={
          !timingsError && duration !== null && duration <= MAX_CLIP_DURATION_MS
            ? (timings.find((timing) => timing.verseNumber === from)?.fromMs ??
              null)
            : null
        }
        endMs={
          !timingsError && duration !== null && duration <= MAX_CLIP_DURATION_MS
            ? (timings.find((timing) => timing.verseNumber === to)?.toMs ??
              null)
            : null
        }
      />
    </div>
  )
}

export default VerseSelect
