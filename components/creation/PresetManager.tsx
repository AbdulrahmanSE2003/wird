"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  MAX_PRESETS,
  PRESET_STORAGE_KEY,
  readPresets,
  snapshotPreset,
  writePresets,
  type StylePreset,
} from "@/lib/creation/presets"
import { matchesTafsir, tafsirPlainText } from "@/lib/creation/tafsir"
import type { RecitationData } from "@/lib/creation/types"
import { useProgressStore } from "@/lib/store/progress"

const empty: StylePreset[] = []
let cachedRaw: string | null | undefined
let cachedPresets = empty
const changed = "wird-presets-changed"
function snapshot() {
  try {
    const raw = localStorage.getItem(PRESET_STORAGE_KEY)
    if (raw !== cachedRaw) {
      cachedRaw = raw
      cachedPresets = readPresets(localStorage)
    }
    return cachedPresets
  } catch {
    return empty
  }
}
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback)
  window.addEventListener(changed, callback)
  return () => {
    window.removeEventListener("storage", callback)
    window.removeEventListener(changed, callback)
  }
}

export default function PresetManager({
  recitation,
}: {
  recitation: RecitationData
}) {
  const presets = useSyncExternalStore(subscribe, snapshot, () => empty)
  const [name, setName] = useState("")
  const [message, setMessage] = useState("")
  const [loading, setLoading] = useState(false)
  const request = useRef<AbortController | null>(null)
  useEffect(
    () => () => {
      request.current?.abort()
    },
    [recitation.chapterId, recitation.from, recitation.to]
  )

  function save(next: StylePreset[]) {
    try {
      writePresets(localStorage, next)
      window.dispatchEvent(new Event(changed))
      return true
    } catch {
      setMessage("تعذر حفظ البريسيت على هذا المتصفح.")
      return false
    }
  }
  function capture(label: string, id?: string) {
    const state = useProgressStore.getState()
    return snapshotPreset(
      label,
      state.video,
      {
        ...state.text,
        tafsirEnabled:
          !!state.text.tafsirEnabled && matchesTafsir(state.tafsir, recitation),
      },
      id
    )
  }
  function add() {
    if (!name.trim()) {
      setMessage("اكتب اسم البريسيت أولًا.")
      return
    }
    if (presets.length >= MAX_PRESETS) {
      setMessage("يمكنك حفظ ٣ بريسيتات كحد أقصى.")
      return
    }
    if (save([...presets, capture(name)])) {
      setName("")
      setMessage("اتحفظ البريسيت على جهازك.")
    }
  }
  async function apply(preset: StylePreset) {
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    const state = useProgressStore.getState()
    state.setVideo(preset.video)
    state.setText({
      ...preset.text,
      tafsirEnabled: false,
      ...(preset.text.tafsirEnabled && preset.text.position === "bottom"
        ? { position: "center" }
        : {}),
    })
    setMessage(`اتطبّق بريسيت «${preset.name}».`)
    if (!preset.text.enabled || !preset.text.tafsirEnabled) {
      setLoading(false)
      return
    }
    if (matchesTafsir(state.tafsir, recitation)) {
      state.setText({ tafsirEnabled: true })
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const query = new URLSearchParams({
        chapter: String(recitation.chapterId),
        from: String(recitation.from),
        to: String(recitation.to),
      })
      const response = await fetch(`/api/tafsir?${query}`, {
        signal: controller.signal,
      })
      if (!response.ok) throw new Error("تعذر تحميل التفسير للآيات الحالية.")
      const { data } = (await response.json()) as {
        data: {
          chapterId: number
          from: number
          to: number
          resourceId: 16
          name: string
          verses: Array<{ verseNumber: number; html: string }>
        }
      }
      const parsed = {
        ...data,
        verses: data.verses.map((verse) => ({
          verseNumber: verse.verseNumber,
          text: tafsirPlainText(verse.html),
        })),
      }
      if (!matchesTafsir(parsed, recitation))
        throw new Error("التفسير غير مكتمل للآيات الحالية.")
      if (controller.signal.aborted) return
      const current = useProgressStore.getState()
      if (
        current.selection &&
        (current.selection.chapterId !== String(recitation.chapterId) ||
          current.selection.from !== recitation.from ||
          current.selection.to !== recitation.to)
      )
        return
      current.setTafsir(parsed)
      current.setText({ tafsirEnabled: true })
    } catch (error) {
      if (!controller.signal.aborted)
        setMessage(
          error instanceof Error
            ? `${error.message} اتطبقت باقي الإعدادات.`
            : "تعذر تحميل التفسير؛ اتطبقت باقي الإعدادات."
        )
    } finally {
      if (request.current === controller) {
        request.current = null
        setLoading(false)
      }
    }
  }
  return (
    <section
      className="space-y-3 rounded-xl border bg-card p-5"
      aria-label="بريسيتاتي"
    >
      <div>
        <h3 className="font-semibold">بريسيتاتي</h3>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          احفظ حتى ٣ إعدادات على هذا المتصفح. الخلفية والتلاوة تفضل زي ما
          اخترتها.
        </p>
      </div>
      {presets.length > 0 && (
        <ul className="space-y-2">
          {presets.map((preset) => (
            <li key={preset.id} className="space-y-2 rounded-lg border p-3">
              <p className="text-sm font-medium break-words">{preset.name}</p>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  disabled={loading}
                  onClick={() => void apply(preset)}
                >
                  تطبيق
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={loading}
                  aria-label={`تحديث ${preset.name}`}
                  onClick={() => {
                    if (
                      save(
                        presets.map((item) =>
                          item.id === preset.id
                            ? capture(item.name, item.id)
                            : item
                        )
                      )
                    )
                      setMessage(`اتحدّث بريسيت «${preset.name}».`)
                  }}
                >
                  تحديث
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={loading}
                  aria-label={`حذف ${preset.name}`}
                  onClick={() => {
                    if (save(presets.filter((item) => item.id !== preset.id)))
                      setMessage(`اتحذف بريسيت «${preset.name}».`)
                  }}
                >
                  حذف
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {presets.length < MAX_PRESETS && (
        <div className="flex gap-2">
          <Input
            aria-label="اسم البريسيت"
            placeholder="اسم البريسيت"
            maxLength={40}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <Button type="button" variant="outline" onClick={add}>
            حفظ الحالي
          </Button>
        </div>
      )}
      {loading && (
        <p role="status" className="text-xs text-muted-foreground">
          جارٍ تحميل التفسير للآيات الحالية...
        </p>
      )}
      {message && (
        <p role="status" className="text-xs leading-5 text-muted-foreground">
          {message}
        </p>
      )}
    </section>
  )
}
