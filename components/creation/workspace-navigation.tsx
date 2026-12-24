"use client"

import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import { ArrowLeft, ArrowRight, Check, LockKeyhole } from "lucide-react"
import { useProgressStore } from "@/lib/store/progress"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

const steps = [
  { slug: "recitation", title: "التلاوة", description: "القارئ والآيات" },
  { slug: "video", title: "إعداد الفيديو", description: "الخلفية والأبعاد" },
  { slug: "styling", title: "النص والتنسيق", description: "الخط والمظهر" },
  { slug: "export", title: "التصدير", description: "المراجعة النهائية" },
] as const

function useWorkspace() {
  const pathname = usePathname()
  const query = useSearchParams()
  const selection = useProgressStore((state) => state.selection)
  const ready = useProgressStore((state) => state.recitationReady)
  const hydrated = useProgressStore((state) => state.hydrated)
  const index = Math.max(
    0,
    steps.findIndex((step) => pathname.endsWith(`/${step.slug}`))
  )
  const sameSelection =
    !!selection &&
    query.get("reciterId") === selection.reciterId &&
    query.get("chapterId") === selection.chapterId &&
    (!query.get("from") || Number(query.get("from")) === selection.from) &&
    (!query.get("to") || Number(query.get("to")) === selection.to)
  const canContinue = index > 0 || Boolean(hydrated && ready && sameSelection)
  const href = (slug: string) => {
    const params = new URLSearchParams(query.toString())
    if (index === 0 && selection && canContinue) {
      params.set("reciterId", selection.reciterId)
      params.set("chapterId", selection.chapterId)
      params.set("from", String(selection.from))
      params.set("to", String(selection.to))
    }
    const suffix = params.toString()
    return `/create/${slug}${suffix ? `?${suffix}` : ""}`
  }
  return { index, canContinue, href }
}

export function CreationSteps() {
  const { index, href } = useWorkspace()
  return (
    <nav aria-label="خطوات إنشاء المقطع" className="pb-1">
      <ol className="grid grid-cols-4 gap-1 sm:gap-4">
        {steps.map((step, i) => {
          const active = i === index
          const complete = i < index
          const content = (
            <>
              <span
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums sm:size-9",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : complete
                      ? "border-primary/30 bg-primary-container text-primary"
                      : "border-border text-muted-foreground"
                )}
              >
                {complete ? (
                  <Check className="size-4" />
                ) : (
                  String(i + 1).padStart(2, "0")
                )}
              </span>
              <span className="min-w-0">
                <span
                  className={cn(
                    "block text-[11px] leading-4 font-semibold sm:text-sm",
                    !active && !complete && "text-muted-foreground"
                  )}
                >
                  {step.title}
                </span>
                <span className="mt-0.5 hidden text-xs text-muted-foreground sm:block">
                  {step.description}
                </span>
              </span>
            </>
          )
          return (
            <li
              key={step.slug}
              className={cn(
                "border-b-2 pb-3",
                active
                  ? "border-primary"
                  : complete
                    ? "border-primary/30"
                    : "border-border/50"
              )}
            >
              {complete ? (
                <Link
                  href={href(step.slug)}
                  className="flex flex-col items-center gap-2 rounded-md text-center focus-visible:outline-2 focus-visible:outline-ring sm:flex-row sm:gap-3 sm:text-start"
                >
                  {content}
                </Link>
              ) : (
                <div
                  className="flex flex-col items-center gap-2 text-center sm:flex-row sm:gap-3 sm:text-start"
                  aria-current={active ? "step" : undefined}
                >
                  {content}
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export function CreationNavigation() {
  const { index, canContinue, href } = useWorkspace()
  return (
    <div className="mt-8 flex flex-wrap items-center justify-between gap-3 pt-5">
      {index > 0 ? (
        <Button size={"xl"} asChild variant={"outline"}>
          <Link href={href(steps[index - 1].slug)}>
            <ArrowRight className="size-4" /> السابق
          </Link>
        </Button>
      ) : (
        <span className="text-xs text-muted-foreground">
          اختياراتك محفوظة على هذا الجهاز
        </span>
      )}
      {index < steps.length - 1 &&
        (canContinue ? (
          <Button size={"xl"} asChild>
            <Link href={href(steps[index + 1].slug)}>
              المتابعة <ArrowLeft className="size-4" />
            </Link>
          </Button>
        ) : (
          <div className="text-left">
            <Button
              disabled
              className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground opacity-50"
            >
              <LockKeyhole className="size-4" /> المتابعة
            </Button>
            <p className="mt-1 text-xs text-muted-foreground">
              اختر تلاوة صالحة للمتابعة
            </p>
          </div>
        ))}
    </div>
  )
}
