"use client"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { ChevronDown, Upload } from "lucide-react"
import { HelpTip } from "@/components/shared/HelpTip"
import { useProgressStore } from "@/lib/store/progress"
import { matchesTafsir, tafsirPlainText } from "@/lib/creation/tafsir"
import {
  getAsset,
  resolveAsset,
  LOCAL_IMAGE_ID,
  type LocalImage,
  MEDIA_ASSETS,
  MEDIA_CATEGORIES,
  type MediaAsset,
  type MediaCategory,
} from "@/lib/creation/assets"
import type { Ratio, RecitationData, TextSettings } from "@/lib/creation/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import CompositionPreview from "./CompositionPreview"

const card = "space-y-4 rounded-xl border bg-card p-5"
function Choice({
  label,
  value,
  options,
  help,
  disabled,
  onChange,
}: {
  label: string
  value: string
  options: [string, string][]
  help?: string
  disabled?: boolean
  onChange: (v: string) => void
}) {
  return (
    <div className="space-y-2 text-sm">
      <div className="flex items-center gap-1">
        <span>{label}</span>
        {help && <HelpTip label={label}>{help}</HelpTip>}
      </div>
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger aria-label={label} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map(([v, name]) => (
            <SelectItem key={v} value={v}>
              {name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
function Range({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  disabled,
  help,
  onChange,
}: {
  label: string
  value: number
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  help?: string
  onChange: (v: number) => void
}) {
  return (
    <div className="space-y-3 text-sm">
      <div className="flex items-center gap-1">
        <span>{label}</span>
        {help && <HelpTip label={label}>{help}</HelpTip>}
      </div>
      <Slider
        aria-label={label}
        value={[value]}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        onValueChange={([v]) => onChange(v)}
      />
    </div>
  )
}
function Toggle({
  label,
  value,
  onChange,
}: {
  label: string
  value: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <Switch checked={value} onCheckedChange={onChange} />
      {label}
    </label>
  )
}
function MediaThumbnail({ item }: { item: MediaAsset }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: "150px" }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={ref} className="relative aspect-video bg-secondary">
      {item.type === "image" ? (
        <Image
          src={item.src}
          alt=""
          fill
          unoptimized
          sizes="160px"
          className="object-cover"
        />
      ) : visible ? (
        <video
          src={item.src}
          preload="metadata"
          muted
          playsInline
          className="h-full w-full object-cover"
        />
      ) : null}
    </div>
  )
}
export function VideoEditor({ recitation }: { recitation: RecitationData }) {
  const video = useProgressStore((s) => s.video),
    setVideo = useProgressStore((s) => s.setVideo)
  const localImage = useProgressStore((s) => s.localImage)
  const setLocalImage = useProgressStore((s) => s.setLocalImage)
  const asset = resolveAsset(video.assetId, localImage),
    duration = (recitation.endMs - recitation.startMs) / 1000
  const [imageError, setImageError] = useState("")
  const [validatingImage, setValidatingImage] = useState(false)
  const uploadVersion = useRef(0)
  useEffect(
    () => () => {
      uploadVersion.current++
    },
    []
  )
  const uploadImage = async (file: File) => {
    const version = ++uploadVersion.current
    setImageError("")
    const allowed = ["image/jpeg", "image/png", "image/webp"]
    if (!allowed.includes(file.type)) {
      setImageError("اختار صورة بصيغة JPG أو PNG أو WebP.")
      return
    }
    if (file.size === 0 || file.size > 20 * 1024 * 1024) {
      setImageError("اختار صورة حجمها لا يزيد عن ٢٠ ميجابايت.")
      return
    }
    setValidatingImage(true)
    const temporaryUrl = URL.createObjectURL(file)
    try {
      await new Promise<void>((resolve, reject) => {
        const image = new window.Image()
        image.onload = () =>
          image.naturalWidth && image.naturalHeight
            ? resolve()
            : reject(new Error())
        image.onerror = () => reject(new Error())
        image.src = temporaryUrl
      })
      if (version !== uploadVersion.current) return
      setLocalImage(
        {
          url: URL.createObjectURL(file),
          mimeType: file.type as LocalImage["mimeType"],
        },
        Math.min(150, Math.max(0.1, duration))
      )
      setMediaType("image")
    } catch {
      if (version === uploadVersion.current)
        setImageError("تعذر فتح الصورة. جرّب صورة تانية.")
    } finally {
      URL.revokeObjectURL(temporaryUrl)
      if (version === uploadVersion.current) setValidatingImage(false)
    }
  }
  const max =
    asset?.type === "video" ? (asset.duration ?? 0) : Math.max(1, duration)
  const [mediaType, setMediaType] = useState<"image" | "video">(
    asset?.type ?? "image"
  )
  const [openCategory, setOpenCategory] = useState<MediaCategory | null>(
    asset?.category ?? "islamic"
  )
  const shownEnd = Math.min(video.end, max)
  const choose = (id: string) => {
    uploadVersion.current++
    setValidatingImage(false)
    setImageError("")
    const a = getAsset(id)
    if (a)
      setVideo({
        assetId: id,
        start: 0,
        end: Math.min(
          a.duration ?? duration,
          duration,
          a.type === "video" ? 10 : duration
        ),
      })
  }
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <section className={card}>
          <h3 className="font-semibold">قوالب جاهزة</h3>
          <p className="text-xs text-muted-foreground">
            اختر بداية مناسبة، وتقدر تعدّل كل التفاصيل بعدها.
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              {
                name: "هادئ",
                video: {
                  filter: "muted" as const,
                  blur: 1,
                  overlayColor: "#000000",
                  overlayOpacity: 15,
                },
                text: {
                  font: "naskh" as const,
                  weight: 400 as const,
                  color: "#ffffff",
                  background: true,
                  backgroundColor: "#000000",
                  backgroundOpacity: 56,
                },
              },
              {
                name: "ليلي",
                video: {
                  filter: "mono" as const,
                  blur: 2,
                  overlayColor: "#101a28",
                  overlayOpacity: 30,
                },
                text: {
                  font: "cairo" as const,
                  weight: 700 as const,
                  color: "#ffffff",
                  background: true,
                  backgroundColor: "#111827",
                  backgroundOpacity: 65,
                },
              },
              {
                name: "دافئ",
                video: {
                  filter: "soft" as const,
                  blur: 0,
                  overlayColor: "#654525",
                  overlayOpacity: 20,
                },
                text: {
                  font: "amiri" as const,
                  weight: 400 as const,
                  color: "#fff8e7",
                  background: true,
                  backgroundColor: "#302419",
                  backgroundOpacity: 60,
                },
              },
            ].map((item) => (
              <Button
                key={item.name}
                variant="outline"
                onClick={() => {
                  setVideo(item.video)
                  useProgressStore.getState().setText(item.text)
                }}
              >
                {item.name}
              </Button>
            ))}
          </div>
        </section>
        <section className={card}>
          <h3 className="font-semibold">الخلفية</h3>
          <p className="text-xs text-muted-foreground">
            اختر صورة أو فيديو من المكتبة، أو استخدم صورة من جهازك.
          </p>
          <div className="space-y-2 rounded-lg border border-dashed p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="text-sm font-medium">صورتك الخاصة</p>
                <p className="text-xs leading-5 text-muted-foreground">
                  صورتك تفضل على جهازك وتتمسح من ذاكرة الصفحة بعد التصدير.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                asChild
                disabled={validatingImage}
              >
                <label className="cursor-pointer">
                  <Upload aria-hidden="true" className="size-4" />
                  {validatingImage
                    ? "جارٍ فتح الصورة..."
                    : localImage
                      ? "تغيير الصورة"
                      : "اختيار صورة"}
                  <input
                    className="sr-only"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={validatingImage}
                    onChange={(event) => {
                      const file = event.currentTarget.files?.[0]
                      event.currentTarget.value = ""
                      if (file) void uploadImage(file)
                    }}
                  />
                </label>
              </Button>
            </div>
            {video.assetId === LOCAL_IMAGE_ID && localImage && (
              <p className="text-xs font-medium text-primary">
                صورتك مستخدمة كخلفية
              </p>
            )}
            {imageError && (
              <p role="alert" className="text-xs text-destructive">
                {imageError}
              </p>
            )}
          </div>
          <div className="flex gap-2" role="group" aria-label="نوع الخلفية">
            <Button
              type="button"
              variant={mediaType === "image" ? "default" : "outline"}
              aria-pressed={mediaType === "image"}
              onClick={() => {
                setMediaType("image")
                setOpenCategory("islamic")
              }}
            >
              الصور
            </Button>
            <Button
              type="button"
              variant={mediaType === "video" ? "default" : "outline"}
              aria-pressed={mediaType === "video"}
              onClick={() => {
                setMediaType("video")
                setOpenCategory("peace")
              }}
            >
              الفيديوهات
            </Button>
          </div>
          <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
            {(Object.keys(MEDIA_CATEGORIES) as MediaCategory[]).map(
              (category) => {
                const items = MEDIA_ASSETS.filter(
                  (item) =>
                    item.type === mediaType && item.category === category
                )
                if (!items.length) return null
                const expanded = openCategory === category
                return (
                  <section key={category} className="space-y-2">
                    <Button
                      type="button"
                      variant="ghost"
                      className="flex h-auto w-full items-center justify-between gap-2 rounded-none border-0 border-b px-0 py-2 text-start text-sm font-medium hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
                      aria-expanded={expanded}
                      aria-controls={`media-${mediaType}-${category}`}
                      onClick={() =>
                        setOpenCategory((current) =>
                          current === category ? null : category
                        )
                      }
                    >
                      <span>
                        {MEDIA_CATEGORIES[category]}{" "}
                        <span className="text-xs text-muted-foreground">
                          ({items.length})
                        </span>
                      </span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`size-4 transition-transform ${expanded ? "rotate-180" : ""}`}
                      />
                    </Button>
                    {expanded && (
                      <div
                        id={`media-${mediaType}-${category}`}
                        className="grid grid-cols-2 gap-2 sm:grid-cols-3"
                      >
                        {items.map((item) => (
                          <Button
                            variant="outline"
                            key={item.id}
                            type="button"
                            onClick={() => choose(item.id)}
                            aria-pressed={item.id === video.assetId}
                            className={`block h-auto overflow-hidden p-0 text-start whitespace-normal ${item.id === video.assetId ? "border-primary ring-2 ring-primary" : "border-border"}`}
                          >
                            <MediaThumbnail item={item} />
                            <span className="block p-2 text-xs leading-5">
                              {item.label}
                            </span>
                          </Button>
                        ))}
                      </div>
                    )}
                  </section>
                )
              }
            )}
          </div>
        </section>
        <section className={card}>
          <h3 className="font-semibold">مظهر الخلفية</h3>
          <Choice
            label="الفلتر"
            help="غيّر ألوان الخلفية فقط؛ النص والتلاوة يفضلوا كما هما."
            value={video.filter ?? "none"}
            options={[
              ["none", "طبيعي"],
              ["muted", "ألوان هادئة"],
              ["mono", "أبيض وأسود"],
              ["vivid", "ألوان زاهية"],
              ["soft", "تباين هادئ"],
            ]}
            onChange={(filter) =>
              setVideo({ filter: filter as typeof video.filter })
            }
          />
          <Range
            label={`تمويه الخلفية: ${video.blur ?? 0}`}
            help="يضيف نعومة للصورة أو الفيديو خلف الآيات، من غير ما يموّه الكلام."
            min={0}
            max={8}
            value={video.blur ?? 0}
            onChange={(blur) => setVideo({ blur })}
          />
          <label className="flex items-center gap-3 text-sm">
            لون طبقة الخلفية
            <Input
              aria-label="لون طبقة الخلفية"
              type="color"
              className="h-10 w-16 p-1"
              value={video.overlayColor ?? "#000000"}
              onChange={(e) => setVideo({ overlayColor: e.target.value })}
            />
          </label>
          <Range
            label={`قوة طبقة اللون: ${video.overlayOpacity ?? 0}%`}
            help="تضيف طبقة باللون المختار فوق الخلفية. زيادتها تساعد الآيات تظهر بوضوح."
            min={0}
            max={80}
            value={video.overlayOpacity ?? 0}
            onChange={(overlayOpacity) => setVideo({ overlayOpacity })}
          />
          <p className="text-xs text-muted-foreground">
            التعتيم يساعد على وضوح الآيات فوق الخلفية.
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              setVideo({
                filter: "none",
                blur: 0,
                overlayColor: "#000000",
                overlayOpacity: 0,
              })
            }
          >
            إعادة ضبط المظهر
          </Button>
        </section>
        <section className={card}>
          <h3 className="font-semibold">أبعاد المقطع</h3>
          <div className="flex gap-2">
            {(["9:16", "16:9", "1:1"] as Ratio[]).map((ratio) => (
              <Button
                variant={ratio === video.ratio ? "default" : "outline"}
                key={ratio}
                onClick={() => setVideo({ ratio })}
                aria-pressed={ratio === video.ratio}
              >
                {ratio}
              </Button>
            ))}
          </div>
        </section>
        <section className={card}>
          <h3 className="font-semibold">ملاءمة الخلفية وموضعها</h3>
          <Choice
            label="الملاءمة"
            help="الملء يغطي الإطار وقد يقص الأطراف، والاحتواء يظهر الخلفية كاملة وقد يترك مساحة فارغة."
            value={video.fit}
            options={[
              ["cover", "ملء الإطار"],
              ["contain", "احتواء"],
            ]}
            onChange={(v) => setVideo({ fit: v as "cover" | "contain" })}
          />
          <Range
            label="أفقي"
            value={video.x}
            onChange={(x) => setVideo({ x })}
          />
          <Range
            label="رأسي"
            value={video.y}
            onChange={(y) => setVideo({ y })}
          />
        </section>
        <section className={card}>
          <h3 className="font-semibold">مقطع الخلفية</h3>
          <p className="text-xs text-muted-foreground">
            {asset?.type === "video"
              ? `مدة الفيديو ${max.toFixed(1)} ثانية. يُكرر المقطع المحدد حتى تنتهي التلاوة.`
              : "تُكرر الصورة الثابتة حتى تنتهي التلاوة."}
          </p>
          <Range
            label={`البداية: ${video.start.toFixed(1)} ث`}
            help="حدد الجزء الذي يبدأ منه فيديو الخلفية. يُكرر الجزء المختار حتى تنتهي التلاوة."
            disabled={asset?.type !== "video"}
            max={Math.max(0, max - 0.1)}
            step={0.1}
            value={Math.min(video.start, Math.max(0, max - 0.1))}
            onChange={(start) =>
              setVideo({ start, end: Math.max(start + 0.1, video.end) })
            }
          />
          <Range
            label={`${asset?.type === "image" ? "مدة الصورة" : "النهاية"}: ${shownEnd.toFixed(1)} ث`}
            min={0.1}
            max={max}
            step={0.1}
            value={shownEnd}
            onChange={(end) =>
              setVideo({
                end,
                start: Math.min(video.start, Math.max(0, end - 0.1)),
              })
            }
          />
          <p className="text-xs text-muted-foreground">
            مدة المقطع المختار: {Math.max(0, shownEnd - video.start).toFixed(1)}{" "}
            ث • مدة التلاوة: {duration.toFixed(1)} ث
          </p>
        </section>
      </div>
      <CompositionPreview recitation={recitation} />
    </div>
  )
}
export function StylingEditor({ recitation }: { recitation: RecitationData }) {
  const text = useProgressStore((s) => s.text),
    setText = useProgressStore((s) => s.setText)
  const tafsir = useProgressStore((s) => s.tafsir)
  const setTafsir = useProgressStore((s) => s.setTafsir)
  const [loadingTafsir, setLoadingTafsir] = useState(false)
  const [tafsirError, setTafsirError] = useState("")
  const tafsirRequest = useRef<AbortController | null>(null)
  useEffect(
    () => () => {
      tafsirRequest.current?.abort()
    },
    [recitation.chapterId, recitation.from, recitation.to]
  )
  const toggleTafsir = async (enabled: boolean) => {
    if (!enabled) {
      tafsirRequest.current?.abort()
      setText({ tafsirEnabled: false })
      setTafsirError("")
      return
    }
    if (matchesTafsir(tafsir, recitation)) {
      setText({
        tafsirEnabled: true,
        ...(useProgressStore.getState().text.position === "bottom"
          ? { position: "center" }
          : {}),
      })
      return
    }
    const controller = new AbortController()
    tafsirRequest.current?.abort()
    tafsirRequest.current = controller
    setTafsirError("")
    setLoadingTafsir(true)
    try {
      const query = new URLSearchParams({
        chapter: String(recitation.chapterId),
        from: String(recitation.from),
        to: String(recitation.to),
      })
      const response = await fetch(`/api/tafsir?${query}`, {
        signal: controller.signal,
      })
      if (!response.ok)
        throw new Error("تعذر تحميل التفسير الآن، حاول مرة أخرى.")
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
        throw new Error("التفسير غير مكتمل للآيات المختارة.")
      if (controller.signal.aborted) return
      setTafsir(parsed)
      setText({
        tafsirEnabled: true,
        ...(useProgressStore.getState().text.position === "bottom"
          ? { position: "center" }
          : {}),
      })
    } catch (error) {
      if (!controller.signal.aborted)
        setTafsirError(
          error instanceof Error ? error.message : "تعذر تحميل التفسير"
        )
    } finally {
      if (tafsirRequest.current === controller) {
        tafsirRequest.current = null
        setLoadingTafsir(false)
      }
    }
  }
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <section className={card}>
          <h3 className="font-semibold">النص القرآني</h3>
          <Toggle
            label="إظهار الآيات"
            value={text.enabled}
            onChange={(enabled) => {
              if (!enabled) {
                tafsirRequest.current?.abort()
                setLoadingTafsir(false)
              }
              setText({
                enabled,
                ...(!enabled ? { tafsirEnabled: false } : {}),
              })
            }}
          />
          <Toggle
            label="إضافة أقواس ﴿ ﴾ حول الآية"
            value={text.verseBrackets ?? false}
            onChange={(verseBrackets) => setText({ verseBrackets })}
          />
          <div className="space-y-2 rounded-lg border bg-secondary/40 p-4">
            <label className="flex items-center gap-2 text-sm font-medium">
              <Switch
                checked={
                  !!text.tafsirEnabled && matchesTafsir(tafsir, recitation)
                }
                disabled={loadingTafsir || !text.enabled}
                onCheckedChange={(enabled) => void toggleTafsir(enabled)}
              />
              إظهار التفسير الميسر في الفيديو
            </label>
            <p className="text-xs leading-5 text-muted-foreground">
              يظهر تفسير كل آية معها، من Quran Foundation. قد لا يتسع النص
              الطويل في بعض الأبعاد.
            </p>
            {!!text.tafsirEnabled && matchesTafsir(tafsir, recitation) && (
              <div className="space-y-4 border-t pt-4">
                <p className="text-xs leading-5 text-muted-foreground">
                  التفسير يظهر أسفل الفيديو، وتقدر تغيّر موضع الآية من قسم الموضع
                  والمحاذاة.
                </p>
                <label className="flex items-center gap-3 text-sm">
                  لون نص التفسير
                  <Input
                    aria-label="لون نص التفسير"
                    type="color"
                    className="h-10 w-16 p-1"
                    value={text.tafsirColor ?? "#ffffff"}
                    onChange={(event) =>
                      setText({ tafsirColor: event.target.value })
                    }
                  />
                </label>
                <Toggle
                  label="خلفية للتفسير"
                  value={text.tafsirBackground ?? true}
                  onChange={(tafsirBackground) => setText({ tafsirBackground })}
                />
                {(text.tafsirBackground ?? true) && (
                  <>
                    <label className="flex items-center gap-3 text-sm">
                      لون خلفية التفسير
                      <Input
                        aria-label="لون خلفية التفسير"
                        type="color"
                        className="h-10 w-16 p-1"
                        value={text.tafsirBackgroundColor ?? "#000000"}
                        onChange={(event) =>
                          setText({ tafsirBackgroundColor: event.target.value })
                        }
                      />
                    </label>
                    <Range
                      label={`وضوح خلفية التفسير: ${text.tafsirBackgroundOpacity ?? 78}%`}
                      value={text.tafsirBackgroundOpacity ?? 78}
                      onChange={(tafsirBackgroundOpacity) =>
                        setText({ tafsirBackgroundOpacity })
                      }
                    />
                  </>
                )}
              </div>
            )}
            {loadingTafsir && (
              <p role="status" className="text-xs">
                جارٍ تحميل التفسير...
              </p>
            )}
            {tafsirError && (
              <p role="alert" className="text-xs text-destructive">
                {tafsirError}
              </p>
            )}
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-sm font-medium">خط الآيات</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                اختر خطًا نسخيًا وشاهد شكله في المعاينة قبل التصدير.
              </p>
            </div>
            <div
              className="grid grid-cols-2 gap-2"
              role="group"
              aria-label="خط الآيات"
            >
              {(
                [
                  ["uthmani", "حفص العثماني", "Uthmanic Hafs"],
                  ["amiri", "أميري قرآن", "Amiri Quran"],
                  ["sans", "أميري", "Amiri"],
                  ["naskh", "نوتو نسخ", "Noto Naskh Arabic"],
                  ["scheherazade", "شهرزاد", "Scheherazade New"],
                ] as const
              ).map(([font, label, family]) => (
                <button
                  key={font}
                  type="button"
                  aria-pressed={text.font === font}
                  onClick={() =>
                    setText({
                      font,
                      ...(["amiri", "uthmani"].includes(font)
                        ? { weight: 400 }
                        : {}),
                    })
                  }
                  className={`space-y-1 rounded-lg border px-3 py-3 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${text.font === font ? "border-primary bg-accent text-accent-foreground" : "border-border bg-background hover:bg-secondary"}`}
                >
                  <span className="block text-xs font-medium">{label}</span>
                  <span
                    className="block text-xl leading-loose"
                    style={{ fontFamily: `"${family}", serif` }}
                  >
                    بِسْمِ اللَّهِ
                  </span>
                </button>
              ))}
            </div>
            <p className="text-xs leading-5 text-muted-foreground">
              خط حفص العثماني متاح من Quran Foundation.
            </p>
            {!(
              ["uthmani", "amiri", "sans", "naskh", "scheherazade"] as string[]
            ).includes(text.font) && (
              <p className="text-xs text-muted-foreground">
                الخط المحفوظ لمقطعك ما زال مستخدمًا؛ تقدر تختار خطًا نسخيًا من
                الخيارات أعلاه.
              </p>
            )}
          </div>
          <Choice
            label="سُمك الخط"
            help="اختر خطًا عاديًا أو عريضًا. بعض الخطوط متاحة بسُمك واحد فقط."
            value={String(text.weight ?? 400)}
            options={
              ["amiri", "uthmani"].includes(text.font)
                ? [["400", "عادي"]]
                : [
                    ["400", "عادي"],
                    ["700", "عريض"],
                  ]
            }
            onChange={(weight) =>
              setText({ weight: Number(weight) as 400 | 700 })
            }
          />
          <Choice
            label="حركة النص"
            help="اختر طريقة ظهور الآيات والانتقال بينها أثناء التلاوة."
            value={text.preset ?? "verse"}
            options={[
              ["verse", "ظهور الآية"],
              ["fade", "تلاشي الآيات"],
              ["rise", "صعود هادئ"],
              ["zoom", "تكبير خفيف"],
              ["crossfade", "انتقال متداخل"],
            ]}
            onChange={(preset) =>
              setText({ preset: preset as TextSettings["preset"] })
            }
          />
          <p className="text-xs text-muted-foreground">
            تأثيرات الكلمات تحتاج نص الكلمات المرتبط بتوقيتاتها، وهو غير متوفر
            حاليًا.
          </p>
          <Range
            label={`حجم النص: ${text.size}`}
            value={text.size}
            min={24}
            max={80}
            onChange={(size) => setText({ size })}
          />
          <label className="flex items-center gap-3 text-sm">
            لون النص
            <Input
              aria-label="لون النص"
              className="h-10 w-16 p-1"
              type="color"
              value={text.color}
              onChange={(e) => setText({ color: e.target.value })}
            />
          </label>
          <Toggle
            label="خلفية للنص لتحسين القراءة"
            value={text.background}
            onChange={(background) => setText({ background })}
          />
          {text.background && (
            <>
              <label className="flex items-center gap-3 text-sm">
                لون خلفية النص
                <Input
                  aria-label="لون خلفية النص"
                  className="h-10 w-16 p-1"
                  type="color"
                  value={text.backgroundColor ?? "#000000"}
                  onChange={(e) => setText({ backgroundColor: e.target.value })}
                />
              </label>
              <Range
                label={`وضوح خلفية النص: ${text.backgroundOpacity ?? 56}%`}
                value={text.backgroundOpacity ?? 56}
                onChange={(backgroundOpacity) => setText({ backgroundOpacity })}
              />
            </>
          )}
        </section>
        <section className={card}>
          <h3 className="font-semibold">الموضع والمحاذاة</h3>
          <Choice
            label="موضع النص"
            help={
              text.tafsirEnabled
                ? "التفسير ثابت أسفل الفيديو؛ اختر أعلى أو وسط للآية."
                : undefined
            }
            value={
              text.tafsirEnabled && text.position === "bottom"
                ? "center"
                : text.position
            }
            options={
              text.tafsirEnabled
                ? [
                    ["top", "أعلى"],
                    ["center", "وسط"],
                  ]
                : [
                    ["top", "أعلى"],
                    ["center", "وسط"],
                    ["bottom", "أسفل"],
                  ]
            }

            onChange={(position) =>
              setText({ position: position as TextSettings["position"] })
            }
          />
          <Choice
            label="المحاذاة"
            value={text.align}
            options={[
              ["right", "يمين"],
              ["center", "وسط"],
              ["left", "يسار"],
            ]}
            onChange={(align) =>
              setText({ align: align as TextSettings["align"] })
            }
          />
        </section>
        <section className={card}>
          <h3 className="font-semibold">العلامة المائية</h3>
          <Toggle
            label="إظهار وِرد"
            value={text.watermark}
            onChange={(watermark) => setText({ watermark })}
          />
          <Choice
            label="موضع العلامة المائية"
            value={text.watermarkPosition}
            options={[
              ["top", "أعلى"],
              ["bottom", "أسفل"],
            ]}
            onChange={(watermarkPosition) =>
              setText({
                watermarkPosition:
                  watermarkPosition as TextSettings["watermarkPosition"],
              })
            }
          />
        </section>
      </div>
      <CompositionPreview recitation={recitation} />
    </div>
  )
}
