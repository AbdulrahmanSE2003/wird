"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Film, ImageIcon, Loader2, UploadCloud } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Progress } from "@/components/ui/progress"
import { AlertToast } from "@/components/shared/alert-toast"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  MEDIA_CHUNK_SIZE,
  mediaTypeFromMime,
} from "@/lib/media/upload"
import type { AdminCategory } from "@/lib/admin/types"
import { formatFileSize, formatNumber } from "@/lib/format"

function bytesToBase64(bytes: Uint8Array): string {
  let binary = ""
  const step = 0x8000
  for (let i = 0; i < bytes.length; i += step) {
    binary += String.fromCharCode(...bytes.subarray(i, i + step))
  }
  return btoa(binary)
}

function formatMb(bytes: number) {
  return formatFileSize(bytes)
}

async function getVideoDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const video = document.createElement("video")
    video.preload = "metadata"
    const finish = (value: number | null) => {
      URL.revokeObjectURL(url)
      video.removeAttribute("src")
      resolve(value)
    }
    const timer = window.setTimeout(() => finish(null), 8000)
    video.onloadedmetadata = () => {
      window.clearTimeout(timer)
      finish(Number.isFinite(video.duration) && video.duration > 0 ? video.duration : null)
    }
    video.onerror = () => {
      window.clearTimeout(timer)
      finish(null)
    }
    video.src = url
  })
}

export function MediaUploadForm({
  categories,
  onSuccess,
}: {
  categories: AdminCategory[]
  onSuccess?: () => void
}) {
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState("")
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState({ done: 0, total: 0 })

  const selectedType = file ? mediaTypeFromMime(file.type) : null

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (uploading) return
    setError("")
    const formData = new FormData(event.currentTarget)
    const label = String(formData.get("label") ?? "").trim()
    const category = String(formData.get("category") ?? "").trim()
    const isActive = formData.get("isActive") === "on"
    if (!file) return setError("اختر ملف صورة أو فيديو أولًا.")
    if (!label) return setError("اكتب اسمًا واضحًا للوسيط.")
    if (!category) return setError("اختر التصنيف.")
    const type = mediaTypeFromMime(file.type)
    if (!type)
      return setError("نوع الملف غير مدعوم. الصور: JPG أو PNG أو WebP، والفيديو: MP4 أو WebM.")
    const maxBytes = type === "image" ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES
    if (file.size === 0) return setError("الملف فارغ.")
    if (file.size > maxBytes)
      return setError(`الحد الأقصى ${type === "image" ? "20" : "80"} ميجابايت.`)

    setUploading(true)
    const totalChunks = Math.max(1, Math.ceil(file.size / MEDIA_CHUNK_SIZE))
    setProgress({ done: 0, total: totalChunks })
    let assetId: string | null = null
    try {
      const duration = type === "video" ? await getVideoDuration(file) : null
      const firstBytes = new Uint8Array(
        await file.slice(0, Math.min(MEDIA_CHUNK_SIZE, file.size)).arrayBuffer()
      )
      const initResponse = await fetch("/api/admin/media/upload/init", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label,
          category,
          fileMime: file.type,
          fileName: file.name,
          fileSize: file.size,
          duration,
          isActive,
          firstChunkBase64: bytesToBase64(firstBytes),
        }),
      })
      const initData = (await initResponse.json().catch(() => ({}))) as {
        id?: string
        error?: string
      }
      if (!initResponse.ok || !initData.id)
        throw new Error(initData.error || "تعذر بدء رفع الملف.")
      assetId = initData.id

      for (let index = 0; index < totalChunks; index++) {
        const start = index * MEDIA_CHUNK_SIZE
        const slice = file.slice(start, Math.min(file.size, start + MEDIA_CHUNK_SIZE))
        const response = await fetch(
          `/api/admin/media/upload/${encodeURIComponent(assetId)}/chunks?index=${index}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/octet-stream" },
            body: await slice.arrayBuffer(),
          }
        )
        if (!response.ok) {
          const payload = (await response.json().catch(() => ({}))) as { error?: string }
          throw new Error(payload.error || "تعذر رفع جزء من الملف.")
        }
        setProgress({ done: index + 1, total: totalChunks })
      }

      const completeResponse = await fetch(
        `/api/admin/media/upload/${encodeURIComponent(assetId)}/complete`,
        { method: "POST" }
      )
      if (!completeResponse.ok) {
        const payload = (await completeResponse.json().catch(() => ({}))) as { error?: string }
        throw new Error(payload.error || "تعذر إنهاء رفع الملف.")
      }
      setUploading(false)
      if (onSuccess) onSuccess()
      else {
        router.push("/admin/media")
        router.refresh()
      }
    } catch (uploadError) {
      if (assetId) {
        await fetch(`/api/admin/media/upload/${encodeURIComponent(assetId)}`, {
          method: "DELETE",
        }).catch(() => {})
      }
      setError(
        uploadError instanceof Error ? uploadError.message : "حدث خطأ أثناء الرفع."
      )
      setUploading(false)
    }
  }

  const percentage =
    progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0

  return (
    <form ref={formRef} onSubmit={submit} className="space-y-5">
      <AlertToast message={error} variant="error" />

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="upload-label">اسم الوسيط</Label>
          <Input
            id="upload-label"
            name="label"
            maxLength={120}
            required
            disabled={uploading}
            placeholder="مثال: غروب هادئ على البحر"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="upload-category">التصنيف</Label>
          <Select
            name="category"
            required
            disabled={uploading}
            defaultValue={categories[0]?.id ?? ""}
          >
            <SelectTrigger id="upload-category" className="w-full">
              <SelectValue placeholder="اختر التصنيف" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="upload-file">الملف</Label>
        <label
          htmlFor="upload-file"
          className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-outline-variant bg-secondary/40 px-4 py-8 text-center transition-colors hover:border-primary/60 hover:bg-secondary"
        >
          {file ? (
            selectedType === "video" ? (
              <Film className="size-7 text-primary" aria-hidden="true" />
            ) : (
              <ImageIcon className="size-7 text-primary" aria-hidden="true" />
            )
          ) : (
            <UploadCloud className="size-7 text-primary" aria-hidden="true" />
          )}
          <span className="text-sm font-medium">
            {file ? file.name : "اضغط لاختيار صورة أو فيديو من جهازك"}
          </span>
          <span className="text-xs text-muted-foreground">
            {file
              ? `${selectedType === "video" ? "فيديو" : "صورة"} • ${formatMb(file.size)}`
              : "JPG / PNG / WebP حتى ٢٠ م.ب • MP4 / WebM حتى ٨٠ م.ب"}
          </span>
          <input
            id="upload-file"
            type="file"
            accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
            className="sr-only"
            disabled={uploading}
            onChange={(event) => {
              const chosen = event.currentTarget.files?.[0] ?? null
              setFile(chosen)
              setError("")
            }}
          />
        </label>
        <p className="text-[11px] leading-5 text-muted-foreground">
          يُرفع الملف على أجزاء آمنة (٥١٢ ك.ب للجزء)، ويُفحص نوعه ومحتواه قبل الحفظ. مدة الفيديو تُقرأ تلقائيًا.
        </p>
      </div>

      <label
        htmlFor="upload-active"
        className="flex cursor-pointer items-start gap-3 rounded-xl border border-outline-variant bg-secondary/40 p-4 text-sm"
      >
        <Checkbox
          id="upload-active"
          name="isActive"
          defaultChecked
          disabled={uploading}
          className="mt-1"
        />
        <span>
          <span className="block font-medium">إتاحته في مكتبة الخلفيات</span>
          <span className="mt-0.5 block text-xs text-muted-foreground">
            يمكنك إخفاؤه لاحقًا من القائمة دون حذف الملف.
          </span>
        </span>
      </label>

      {uploading ? (
        <div className="space-y-2 rounded-xl border border-outline-variant bg-card p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              جارٍ رفع الملف...
            </span>
            <span className="font-sans tabular-nums" dir="ltr">
              {formatNumber(progress.done)} / {formatNumber(progress.total)} ({formatNumber(percentage)}٪)
            </span>
          </div>
          <Progress value={percentage} />
        </div>
      ) : null}

      <Button type="submit" size="lg" disabled={uploading || !file}>
        {uploading ? "جارٍ الرفع..." : "رفع وإضافة للمكتبة"}
      </Button>
    </form>
  )
}
