import { Users } from "lucide-react"
import { EmptyState } from "@/components/shared/EmptyState"
import { getReciters } from "@/lib/quran/server-queries"
import type { Reciter } from "@/lib/api/types/reciter"
import { resolveWithFallback } from "@/lib/quran/resolve-with-fallback"
import { ReciterSelectClient } from "./ReciterSelectClient"

type ReciterSelectProps = {
  reciters?: Reciter[]
  selectedReciterId?: string
}

export async function ReciterSelect({
  reciters: initialReciters,
  selectedReciterId,
}: ReciterSelectProps) {
  let reciters: Reciter[] = initialReciters ?? []
  let error: string | null = null

  if (!initialReciters) {
    const { data, error: err } = await resolveWithFallback(() => getReciters(), [])
    reciters = data ?? []
    error = err
  }

  if (error) {
    return (
      <div className="rounded border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
        {error}
      </div>
    )
  }

  if (!reciters.length) {
    return (
      <EmptyState
        icon={<Users className="h-4 w-4" aria-hidden="true" />}
        title="لا يوجد قراء متاحون حالياً"
      />
    )
  }

  return (
    <ReciterSelectClient
      reciters={reciters}
      selectedReciterId={selectedReciterId}
    />
  )
}
