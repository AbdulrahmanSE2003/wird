export type AdminTopic = {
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
  isActive: boolean
  sortOrder: number
  updatedAt?: string
}

export type AdminCategory = {
  id: string
  label: string
  sortOrder: number
  assetCount?: number
}

export type AdminMediaAsset = {
  id: string
  label: string
  category: string
  type: "image" | "video"
  sourceKind: "static" | "url" | "upload"
  src: string
  duration: number | null
  isActive: boolean
  sortOrder: number
  status: "uploading" | "ready"
  fileName: string | null
  fileMime: string | null
  fileSize: number | null
  chunkCount: number
  createdAt: string
  updatedAt: string
}

export type AdminTopicListItem = {
  id: string
  category: string
  title: string
  excerpt: string
  isActive: boolean
  sortOrder: number
  updatedAt: string
}

export type AdminMediaListItem = {
  id: string
  label: string
  category: string
  type: "image" | "video"
  sourceKind: "static" | "url" | "upload"
  src: string
  duration: number | null
  isActive: boolean
  sortOrder: number
  status: "uploading" | "ready"
  fileSize: number | null
}
