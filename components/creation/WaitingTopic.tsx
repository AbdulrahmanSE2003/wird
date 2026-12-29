"use client"

import { useEffect, useState } from "react"
import { Dialog } from "radix-ui"
import { RefreshCw, X } from "lucide-react"
import { Button } from "@/components/ui/button"

type Topic = {
  id: string
  category: string
  title: string
  body: string
  explanation: string
  attribution: string
  grade: string
  reference: string
  sourceName: string
  sourceUrl: string
}

export default function WaitingTopic() {
  const [topic, setTopic] = useState<Topic | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const load = async (previous = "") => {
    setLoading(true)
    setError(false)
    try {
      const response = await fetch(
        `/api/waiting-topic?previous=${encodeURIComponent(previous)}`,
        { cache: "no-store" }
      )
      if (!response.ok) throw new Error("unavailable")
      const result = await response.json()
      setTopic(result.data)
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {
    const controller = new AbortController()
    fetch("/api/waiting-topic", {
      signal: controller.signal,
      cache: "no-store",
    })
      .then((response) => {
        if (!response.ok) throw new Error("unavailable")
        return response.json()
      })
      .then((result) => setTopic(result.data))
      .catch(() => {
        if (!controller.signal.aborted) setError(true)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [])

  const preview = topic?.explanation.split(/\s+/).slice(0, 75).join(" ") ?? ""
  const hasMore = (topic?.explanation.split(/\s+/).length ?? 0) > 75
  return (
    <div className="space-y-4 rounded-lg bg-secondary/60 p-5">
      {loading && !topic ? (
        <p role="status" className="text-sm text-muted-foreground">
          بنجهز لك موضوعًا تقرأه...
        </p>
      ) : null}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          تعذر تحميل الموضوع، حاول مرة أخرى.
        </p>
      )}
      {topic && (
        <>
          <p className="text-xs font-medium text-primary">
            {topic.category} · حديث وشرح
          </p>
          <h4 className="text-lg leading-8 font-semibold">{topic.title}</h4>
          <p
            className="text-base leading-8"
            style={{ fontFamily: '"Noto Naskh Arabic", serif' }}
          >
            {topic.body}
          </p>
          <p className="text-xs text-muted-foreground">
            {topic.attribution} · {topic.grade}
          </p>
          <p className="text-sm leading-7 text-muted-foreground">
            {preview}
            {hasMore ? "…" : ""}
          </p>
          <Dialog.Root>
            <Dialog.Trigger asChild>
              <Button type="button" variant="outline" size="sm">
                اقرأ الموضوع كاملًا
              </Button>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="wird-dialog-backdrop fixed inset-0 z-50 bg-black/55" />
              <Dialog.Content
                dir="rtl"
                data-lenis-prevent=""
                className="wird-dialog fixed top-1/2 left-1/2 z-50 flex max-h-[85dvh] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 flex-col rounded-xl border bg-background p-5 shadow-xl sm:p-7"
              >
                <div className="flex shrink-0 items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-primary">
                      {topic.category} · حديث وشرح
                    </p>
                    <Dialog.Title className="mt-2 text-lg leading-8 font-semibold">
                      {topic.title}
                    </Dialog.Title>
                  </div>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="إغلاق"
                      className="rounded p-2 hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      <X className="size-5" />
                    </button>
                  </Dialog.Close>
                </div>
                <Dialog.Description className="sr-only">
                  نص الحديث وشرحه ومصدره
                </Dialog.Description>
                <div
                  data-lenis-prevent=""
                  className="mt-4 min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain text-sm leading-8 whitespace-pre-line"
                >
                  <p
                    className="text-lg leading-9"
                    style={{ fontFamily: '"Noto Naskh Arabic", serif' }}
                  >
                    {topic.body}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {topic.attribution} · {topic.grade}
                  </p>
                  <h5 className="font-semibold">الشرح</h5>
                  <p>{topic.explanation}</p>
                  <h5 className="font-semibold">المراجع</h5>
                  <p className="text-xs text-muted-foreground">
                    {topic.reference}
                  </p>
                  <a
                    href={topic.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary underline underline-offset-4"
                  >
                    {topic.sourceName}
                  </a>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </>
      )}
      <div>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          disabled={loading}
          onClick={() => void load(topic?.id)}
        >
          <RefreshCw className="size-4" aria-hidden="true" /> موضوع آخر
        </Button>
      </div>
    </div>
  )
}
