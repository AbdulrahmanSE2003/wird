"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useProgressStore } from "@/lib/store/progress"

export default function ProgressRestore() {
  const router = useRouter()
  useEffect(() => {
    let active = true
    Promise.resolve().then(() => useProgressStore.persist?.rehydrate()).then(() => {
      if (!active) return
      const { selection, setHydrated } = useProgressStore.getState()
      const params = new URLSearchParams(window.location.search)
      if (!params.has("reciterId") && !params.has("chapterId") && selection &&
          /^\d+$/.test(selection.reciterId) && (!selection.chapterId || /^\d+$/.test(selection.chapterId)) &&
          Number.isInteger(selection.from) && selection.from > 0 && Number.isInteger(selection.to) && selection.to >= selection.from) {
        params.set("reciterId", selection.reciterId)
        if (selection.chapterId) {
          params.set("chapterId", selection.chapterId)
          params.set("from", String(selection.from))
          params.set("to", String(selection.to))
        }
        router.replace(`${window.location.pathname}?${params.toString()}`, { scroll: false })
      }
      setHydrated()
    }).catch(() => { if (active) useProgressStore.getState().setHydrated() })
    return () => { active = false }
  }, [router])
  return null
}
