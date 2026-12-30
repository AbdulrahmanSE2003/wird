"use server"

import { getAdminSession } from "@/lib/admin/auth"
import { dbConfigured, getSql } from "@/lib/db"
import type { AdminMediaAsset, AdminTopic } from "@/lib/admin/types"

const UNAUTHORIZED = {
  error: "انتهت الجلسة أو غير مصرح لك بهذا الإجراء. سجّل الدخول مرة أخرى.",
}

type TopicDbRow = {
  id: string
  category: string
  title: string
  body: string
  explanation: string
  attribution: string
  grade: string
  reference: string
  source_name: string
  source_url: string
  is_active: boolean
  sort_order: number
  updated_at: string
}

export async function getTopicForAdmin(
  id: string
): Promise<{ topic?: AdminTopic; error?: string }> {
  if (!(await getAdminSession())) return UNAUTHORIZED
  if (!dbConfigured()) return { error: "DATABASE_URL غير مهيأ." }
  const value = typeof id === "string" ? id.trim() : ""
  if (!value) return { error: "معرّف الموضوع غير موجود." }
  try {
    const sql = getSql()
    const rows = await sql`
      SELECT id, category, title, body, explanation, attribution, grade,
             reference, source_name, source_url, is_active, sort_order,
             updated_at
      FROM wird.waiting_topics
      WHERE id = ${value}
      LIMIT 1
    `
    if (!rows.length) return { error: "الموضوع غير موجود." }
    const row = rows[0] as TopicDbRow
    return {
      topic: {
        id: row.id,
        category: row.category,
        title: row.title,
        body: row.body,
        explanation: row.explanation,
        attribution: row.attribution,
        grade: row.grade,
        reference: row.reference,
        sourceName: row.source_name,
        sourceUrl: row.source_url,
        isActive: row.is_active,
        sortOrder: row.sort_order,
        updatedAt: String(row.updated_at ?? ""),
      },
    }
  } catch (error) {
    console.warn(
      "Could not load admin topic",
      error instanceof Error ? error.message : "unknown error"
    )
    return { error: "تعذر تحميل بيانات الموضوع." }
  }
}

type MediaDbRow = {
  id: string
  label: string
  category: string
  type: "image" | "video"
  source_kind: "static" | "url" | "upload"
  src: string
  duration: string | number | null
  is_active: boolean
  sort_order: number
  status: "uploading" | "ready"
  file_name: string | null
  file_mime: string | null
  file_size: string | number | null
  chunk_count: number
  created_at: string
  updated_at: string
}

export async function getMediaAssetForAdmin(
  id: string
): Promise<{ asset?: AdminMediaAsset; error?: string }> {
  if (!(await getAdminSession())) return UNAUTHORIZED
  if (!dbConfigured()) return { error: "DATABASE_URL غير مهيأ." }
  const value = typeof id === "string" ? id.trim() : ""
  if (!value) return { error: "معرّف الوسيط غير موجود." }
  try {
    const sql = getSql()
    const rows = await sql`
      SELECT id, label, category, type, source_kind, src, duration,
             is_active, sort_order, status, file_name, file_mime, file_size,
             chunk_count, created_at, updated_at
      FROM wird.media_assets
      WHERE id = ${value}
      LIMIT 1
    `
    if (!rows.length) return { error: "الوسيط غير موجود." }
    const row = rows[0] as MediaDbRow
    return {
      asset: {
        id: row.id,
        label: row.label,
        category: row.category,
        type: row.type,
        sourceKind: row.source_kind,
        src: row.src,
        duration: row.duration == null ? null : Number(row.duration),
        isActive: row.is_active,
        sortOrder: row.sort_order,
        status: row.status,
        fileName: row.file_name,
        fileMime: row.file_mime,
        fileSize: row.file_size == null ? null : Number(row.file_size),
        chunkCount: row.chunk_count,
        createdAt: String(row.created_at ?? ""),
        updatedAt: String(row.updated_at ?? ""),
      },
    }
  } catch (error) {
    console.warn(
      "Could not load admin media asset",
      error instanceof Error ? error.message : "unknown error"
    )
    return { error: "تعذر تحميل بيانات الوسيط." }
  }
}
