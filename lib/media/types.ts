export type MediaType = "image" | "video"
export type MediaSourceKind = "static" | "url" | "upload"
export type MediaStatus = "uploading" | "ready"

export type MediaAssetRow = {
  id: string
  label: string
  category: string
  type: MediaType
  sourceKind: MediaSourceKind
  src: string
  duration: number | null
  isActive: boolean
  sortOrder: number
  status: MediaStatus
  fileName: string | null
  fileMime: string | null
  fileSize: number | null
  chunkCount: number
  createdAt: string
  updatedAt: string
}

export function mediaFileUrl(id: string) {
  return `/api/media/file/${encodeURIComponent(id)}`
}
