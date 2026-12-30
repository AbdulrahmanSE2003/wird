import "server-only"

import { unstable_cache } from "next/cache"
import { dbConfigured, getSql } from "@/lib/db"
import { readWithRetry } from "@/lib/db/read-with-retry"
import {
  STATIC_MEDIA_ASSETS,
  STATIC_MEDIA_CATEGORIES,
  type MediaAsset,
  type MediaCatalog,
  type MediaCategoryRecord,
} from "@/lib/creation/assets"
import type { MediaAssetRow, MediaSourceKind, MediaStatus } from "./types"

function toNumber(value: unknown): number | null {
  if (value === null || value === undefined) return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

type RawAssetRow = {
  id: string
  label: string
  category: string
  type: string
  source_kind?: string
  src?: string
  duration?: unknown
  is_active?: boolean
  sort_order?: number
  status?: string
  file_name?: string | null
  file_mime?: string | null
  file_size?: unknown
  chunk_count?: number
  created_at?: string
  updated_at?: string
}

function mapAdminRow(row: RawAssetRow): MediaAssetRow {
  return {
    id: row.id,
    label: row.label,
    category: row.category,
    type: row.type === "video" ? "video" : "image",
    sourceKind: (row.source_kind ?? "static") as MediaSourceKind,
    src: row.src ?? "",
    duration: toNumber(row.duration),
    isActive: row.is_active !== false,
    sortOrder: Number(row.sort_order ?? 0),
    status: (row.status ?? "ready") as MediaStatus,
    fileName: row.file_name ?? null,
    fileMime: row.file_mime ?? null,
    fileSize: toNumber(row.file_size),
    chunkCount: Number(row.chunk_count ?? 0),
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
  }
}

function staticFallback(): MediaCatalog {
  return {
    assets: STATIC_MEDIA_ASSETS,
    categories: STATIC_MEDIA_CATEGORIES,
  }
}

async function loadPublicMediaCatalog(): Promise<MediaCatalog> {
  if (!dbConfigured()) return staticFallback()
  try {
    const sql = getSql()
    const [assetRows, categoryRows] = await Promise.all([
      readWithRetry(
        () => sql`
          SELECT id, label, category, type, src, duration
          FROM wird.media_assets
          WHERE is_active = true AND status = 'ready'
          ORDER BY sort_order ASC, label ASC
        `
      ),
      readWithRetry(
        () => sql`
          SELECT id, label, sort_order AS "sortOrder"
          FROM wird.media_categories
          ORDER BY sort_order ASC, label ASC
        `
      ),
    ])
    const categories = categoryRows as MediaCategoryRecord[]
    const categoryList =
      categories.length > 0 ? categories : STATIC_MEDIA_CATEGORIES
    const knownCategories = new Set(categoryList.map((item) => item.id))
    const assets: MediaAsset[] = (assetRows as RawAssetRow[])
      .filter((row) => knownCategories.has(row.category))
      .map((row) => ({
        id: row.id,
        label: row.label,
        category: row.category,
        type: (row.type === "video" ? "video" : "image") as MediaAsset["type"],
        src: row.src ?? "",
        ...(row.duration != null
          ? { duration: Number(row.duration) }
          : {}),
      }))
      .filter((row) => row.src.length > 0)
    return { assets, categories: categoryList }
  } catch (error) {
    console.warn(
      "Could not load media catalog",
      error instanceof Error ? error.message : "unknown error"
    )
    return staticFallback()
  }
}

export const getPublicMediaCatalog = unstable_cache(
  loadPublicMediaCatalog,
  ["public-media-catalog-v1"],
  { revalidate: 3600, tags: ["media-catalog"] }
)

export async function getMediaCategoriesForAdmin(): Promise<
  MediaCategoryRecord[]
> {
  const sql = getSql()
  const rows = await readWithRetry(
    () => sql`
      SELECT id, label, sort_order AS "sortOrder"
      FROM wird.media_categories
      ORDER BY sort_order ASC, label ASC
    `
  )
  return rows as MediaCategoryRecord[]
}

export async function getMediaAssetsForAdmin(): Promise<MediaAssetRow[]> {
  const sql = getSql()
  const rows = await readWithRetry(
    () => sql`
      SELECT id, label, category, type, source_kind, src, duration,
             is_active, sort_order, status, file_name, file_mime, file_size,
             chunk_count, created_at, updated_at
      FROM wird.media_assets
      ORDER BY sort_order ASC, created_at DESC
    `
  )
  return (rows as RawAssetRow[]).map(mapAdminRow)
}

export async function getMediaAssetForAdmin(
  id: string
): Promise<MediaAssetRow | null> {
  const sql = getSql()
  const rows = await readWithRetry(
    () => sql`
      SELECT id, label, category, type, source_kind, src, duration,
             is_active, sort_order, status, file_name, file_mime, file_size,
             chunk_count, created_at, updated_at
      FROM wird.media_assets
      WHERE id = ${id}
      LIMIT 1
    `
  )
  return rows.length ? mapAdminRow(rows[0] as RawAssetRow) : null
}
