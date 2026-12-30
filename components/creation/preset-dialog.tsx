"use client"

import {
  type FormEvent,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"
import {
  Info,
  Palette,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  X,
} from "lucide-react"
import { Dialog } from "radix-ui"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  BUILTIN_STYLES,
  type BuiltInStyle,
  MAX_PRESETS,
  PRESET_STORAGE_KEY,
  readPresets,
  snapshotPreset,
  type StylePreset,
  writePresets,
} from "@/lib/creation/presets"
import { matchesTafsirSelection, tafsirPlainText } from "@/lib/creation/tafsir"
import { formatNumber } from "@/lib/format"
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

type TafsirSelection = { chapterId: number; from: number; to: number }

function currentSelection(): TafsirSelection | null {
  const selection = useProgressStore.getState().selection
  if (!selection) return null
  const chapterId = Number(selection.chapterId)
  if (
    !Number.isInteger(chapterId) ||
    chapterId <= 0 ||
    !Number.isInteger(selection.from) ||
    !Number.isInteger(selection.to) ||
    selection.from < 1 ||
    selection.to < selection.from
  )
    return null
  return { chapterId, from: selection.from, to: selection.to }
}

const FONT_LABELS: Record<StylePreset["text"]["font"], string> = {
  amiri: "أميري قرآن",
  uthmani: "حفص العثماني",
  sans: "أميري",
  naskh: "نوتو نسخ",
  scheherazade: "شهرزاد",
  cairo: "القاهرة",
  ibm: "IBM Plex",
  tajawal: "تجوال",
  "noto-sans": "نوتو سانس",
}
const FILTER_LABELS: Record<StylePreset["video"]["filter"], string> = {
  none: "بدون فلتر",
  muted: "ألوان هادئة",
  mono: "أبيض وأسود",
  vivid: "ألوان زاهية",
  soft: "تباين هادئ",
}

function presetSummary(preset: StylePreset) {
  return `${FONT_LABELS[preset.text.font]} • ${FILTER_LABELS[preset.video.filter]}`
}

function StyleSwatch({
  textColor,
  backgroundColor,
  overlayColor,
  fontClassName = "font-[family-name:var(--font-quran)]",
  sampleText = "بِسْمِ اللَّهِ",
}: {
  textColor: string
  backgroundColor: string
  overlayColor: string
  fontClassName?: string
  sampleText?: string
}) {
  return (
    <span
      aria-hidden="true"
      className="relative flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-outline-variant shadow-inner"
      style={{ backgroundColor: overlayColor }}
    >
      <span
        className="absolute inset-0 opacity-70"
        style={{ backgroundColor }}
      />
      <span
        className={`relative px-1.5 text-center text-xs leading-tight font-medium whitespace-nowrap drop-shadow-sm ${fontClassName}`}
        style={{ color: textColor }}
      >
        {sampleText}
      </span>
    </span>
  )
}

export default function PresetDialog() {
  const presets = useSyncExternalStore(subscribe, snapshot, () => empty)
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const request = useRef<AbortController | null>(null)
  useEffect(
    () => () => {
      request.current?.abort()
    },
    []
  )

  function save(next: StylePreset[]) {
    try {
      writePresets(localStorage, next)
      window.dispatchEvent(new Event(changed))
      return true
    } catch {
      toast.error("تعذر حفظ القالب على هذا المتصفح.")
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
          !!state.text.tafsirEnabled &&
          matchesTafsirSelection(state.tafsir, currentSelection()),
      },
      id
    )
  }
  function add(event?: FormEvent) {
    event?.preventDefault()
    if (!name.trim()) {
      toast.error("اكتب اسمًا للقالب أولًا.")
      inputRef.current?.focus()
      return
    }
    if (presets.length >= MAX_PRESETS) {
      toast.error(`يمكنك حفظ ${formatNumber(MAX_PRESETS)} قوالب كحد أقصى.`)
      return
    }
    if (save([...presets, capture(name)])) {
      setName("")
      toast.success("تم حفظ القالب على هذا المتصفح.")
    }
  }
  function applyBuiltIn(style: BuiltInStyle) {
    request.current?.abort()
    setLoading(false)
    const state = useProgressStore.getState()
    state.setVideo(style.video)
    state.setText(style.text)
    setOpen(false)
    toast.success(`تم تطبيق قالب «${style.name}».`)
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
    setOpen(false)
    toast.success(`تم تطبيق قالب «${preset.name}».`)
    if (!preset.text.enabled || !preset.text.tafsirEnabled) {
      setLoading(false)
      return
    }
    const selection = currentSelection()
    if (!selection) return
    if (matchesTafsirSelection(state.tafsir, selection)) {
      state.setText({ tafsirEnabled: true })
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const query = new URLSearchParams({
        chapter: String(selection.chapterId),
        from: String(selection.from),
        to: String(selection.to),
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
      if (!matchesTafsirSelection(parsed, selection))
        throw new Error("التفسير غير مكتمل للآيات الحالية.")
      if (controller.signal.aborted) return
      const current = useProgressStore.getState()
      const latestSelection = currentSelection()
      if (
        !latestSelection ||
        latestSelection.chapterId !== selection.chapterId ||
        latestSelection.from !== selection.from ||
        latestSelection.to !== selection.to
      )
        return
      current.setTafsir(parsed)
      current.setText({ tafsirEnabled: true })
    } catch (error) {
      if (!controller.signal.aborted) {
        const text =
          error instanceof Error
            ? `${error.message} تم تطبيق باقي إعدادات القالب.`
            : "تعذر تحميل التفسير؛ تم تطبيق باقي إعدادات القالب."
        toast.error(text)
      }
    } finally {
      if (request.current === controller) {
        request.current = null
        setLoading(false)
      }
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button type="button" variant="outline" className="gap-2">
          <Palette className="size-4" aria-hidden="true" />
          القوالب
          {presets.length > 0 ? (
            <span className="ms-0.5 inline-flex size-5 items-center justify-center rounded-full bg-primary-container text-[10px] font-semibold text-primary tabular-nums">
              {formatNumber(presets.length)}
            </span>
          ) : null}
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="wird-dialog-backdrop fixed inset-0 z-50 bg-black/55" />
        <Dialog.Content
          dir="rtl"
          data-lenis-prevent=""
          className="wird-dialog fixed top-1/2 left-1/2 z-50 flex max-h-[88dvh] w-[calc(100%-1.5rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-outline-variant bg-card shadow-2xl"
        >
          <header className="flex shrink-0 items-start justify-between gap-4 border-b border-outline-variant bg-primary-container/55 p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-sm">
                <Palette className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <Dialog.Title className="text-lg font-bold">
                  قوالب المظهر
                </Dialog.Title>
                <Dialog.Description className="mt-1.5 max-w-xl text-xs leading-6 text-on-surface-variant sm:text-sm">
                  القالب يحفظ{" "}
                  <strong className="font-semibold text-on-surface">
                    شكل المقطع فقط
                  </strong>
                  : الفلتر، طبقة الخلفية، الخط والألوان، حجم النص، الحركة
                  والعلامة المائية. لا يحفظ التلاوة ولا الخلفية المختارة، فتقدر
                  تطبّقه على أي مقطع. قوالبك المحفوظة تبقى على هذا المتصفح ولا
                  تنتهي بمرور الوقت.
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="إغلاق"
                className="text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <X className="size-5" aria-hidden="true" />
              </Button>
            </Dialog.Close>
          </header>

          <div
            data-lenis-prevent=""
            className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain p-5 sm:p-6"
          >
            <section aria-labelledby="builtin-styles-title">
              <div className="flex items-center gap-2">
                <Sparkles className="size-4 text-primary" aria-hidden="true" />
                <h3 id="builtin-styles-title" className="text-sm font-semibold">
                  جاهزة للتطبيق بضغطة
                </h3>
              </div>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                اختر شكلًا سريعًا كنقطة بداية، وبعدها كمّل التعديل زي ما تحب.
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {BUILTIN_STYLES.map((style) => (
                  <Button
                    key={style.id}
                    type="button"
                    variant="outline"
                    onClick={() => applyBuiltIn(style)}
                    disabled={loading}
                    className="group/card h-auto flex-col items-stretch justify-between gap-2.5 rounded-xl border-outline-variant bg-background p-3 text-start whitespace-normal transition-all hover:-translate-y-0.5 hover:border-primary/60 hover:bg-primary-container/25 hover:shadow-md"
                  >
                    <div className="flex items-center gap-3">
                      <StyleSwatch
                        textColor={style.text.color ?? "#ffffff"}
                        backgroundColor={
                          style.text.backgroundColor ?? "#000000"
                        }
                        overlayColor={style.video.overlayColor ?? "#000000"}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold">
                          {style.name}
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-4 text-muted-foreground">
                          {FILTER_LABELS[style.video.filter ?? "none"]}
                        </span>
                      </span>
                    </div>
                    <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
                      {style.hint}
                    </p>
                  </Button>
                ))}
              </div>
            </section>

            <section
              aria-labelledby="saved-presets-title"
              className="border-t border-outline-variant/70 pt-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3
                    id="saved-presets-title"
                    className="text-sm font-semibold"
                  >
                    قوالبي المحفوظة
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    احفظ الشكل الحالي باسم يسهّل تذكّره لتعيده في أي مقطع. تُحفظ
                    على هذا المتصفح فقط ولا تُمسح بمرور الوقت.
                  </p>
                </div>
                <span className="rounded-full border border-outline-variant bg-surface-container-low px-2.5 py-1 text-[11px] font-medium text-muted-foreground tabular-nums">
                  {formatNumber(presets.length)} من {formatNumber(MAX_PRESETS)}{" "}
                  قوالب
                </span>
              </div>

              {presets.length > 0 ? (
                <ul className="mt-3 space-y-3">
                  {presets.map((preset) => (
                    <li
                      key={preset.id}
                      className="flex flex-col gap-3 rounded-xl border border-outline-variant bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <StyleSwatch
                          textColor={preset.text.color}
                          backgroundColor={preset.text.backgroundColor}
                          overlayColor={preset.video.overlayColor}
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold break-words">
                            {preset.name}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {presetSummary(preset)}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          size="sm"
                          disabled={loading}
                          onClick={() => void apply(preset)}
                        >
                          تطبيق القالب
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={loading}
                          title="يستبدل إعدادات هذا القالب بشكل المقطع الحالي"
                          onClick={() => {
                            if (
                              save(
                                presets.map((item) =>
                                  item.id === preset.id
                                    ? capture(item.name, item.id)
                                    : item
                                )
                              )
                            ) {
                              toast.success(
                                `تم تحديث قالب «${preset.name}» من الشكل الحالي.`
                              )
                            }
                          }}
                        >
                          <RefreshCw aria-hidden="true" />
                          استبدال بالحالي
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled={loading}
                          aria-label={`حذف ${preset.name}`}
                          onClick={() => {
                            if (
                              save(
                                presets.filter((item) => item.id !== preset.id)
                              )
                            ) {
                              toast.success(`تم حذف قالب «${preset.name}».`)
                            }
                          }}
                        >
                          <Trash2 aria-hidden="true" />
                          حذف
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 flex items-start gap-2 rounded-xl border border-dashed border-outline-variant bg-surface-container-low/60 p-4 text-xs leading-6 text-muted-foreground">
                  <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  لسه مفيش قوالب محفوظة. ظبط الشكل اللي يعجبك من إعدادات الفيديو
                  والتنسيق، وبعدين ارجع هنا واضغط «حفظ الشكل الحالي».
                </p>
              )}

              {presets.length < MAX_PRESETS ? (
                <form
                  onSubmit={add}
                  className="mt-4 rounded-xl border border-dashed border-outline-variant bg-surface-container-low/60 p-3 sm:p-4"
                >
                  <label
                    htmlFor="preset-name"
                    className="text-xs font-medium text-on-surface"
                  >
                    احفظ الشكل الحالي كقالب جديد
                  </label>
                  <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                    <Input
                      ref={inputRef}
                      id="preset-name"
                      placeholder="مثال: أسلوبي الهادئ"
                      maxLength={40}
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                    />
                    <Button type="submit" variant="outline" disabled={loading}>
                      <Save aria-hidden="true" />
                      حفظ الشكل الحالي
                    </Button>
                  </div>
                  <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
                    يمكنك حفظ حتى {formatNumber(MAX_PRESETS)} قوالب، ويمكنك
                    تحديث أي قالب لاحقًا بزر «استبدال بالحالي».
                  </p>
                </form>
              ) : (
                <p className="mt-4 rounded-xl border border-dashed border-outline-variant bg-surface-container-low/60 p-3 text-xs leading-6 text-muted-foreground">
                  وصلت للحد الأقصى ({formatNumber(MAX_PRESETS)} قوالب). احذف
                  قالبًا أو استبدل واحدًا بالشكل الحالي.
                </p>
              )}

              {loading && (
                <p role="status" className="mt-3 text-xs text-muted-foreground">
                  جارٍ تحميل التفسير للآيات الحالية...
                </p>
              )}
            </section>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
