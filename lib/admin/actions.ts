"use server"

import { randomBytes } from "node:crypto"
import { revalidatePath, revalidateTag } from "next/cache"
import { getAdminSession } from "@/lib/admin/auth"
import { getSql } from "@/lib/db"
import {
  SOCIAL_KEYS,
  normalizeSiteSettings,
  type SiteSettings,
} from "@/lib/site"
import {
  CATEGORY_ID_PATTERN,
  EXISTING_MEDIA_ID_PATTERN,
} from "@/lib/media/upload"

import type { ActionState } from "@/lib/admin/action-state"

async function requireAdmin(): Promise<boolean> {
  return Boolean(await getAdminSession())
}

const UNAUTHORIZED: ActionState = {
  error: "انتهت الجلسة أو غير مصرح لك بهذا الإجراء. سجّل الدخول مرة أخرى.",
}

function text(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === "string" ? value.trim() : ""
}

function checkbox(formData: FormData, key: string) {
  const value = formData.get(key)
  return value === "on" || value === "true" || value === "1"
}

function parseInteger(value: string, fallback = 0) {
  if (!value) return fallback
  const number = Number(value)
  return Number.isInteger(number) ? number : NaN
}

function parseDuration(value: string): number | null | "invalid" {
  if (!value) return null
  const number = Number(value)
  if (!Number.isFinite(number) || number <= 0 || number > 600) return "invalid"
  return Math.round(number * 1000) / 1000
}

function isHttpUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === "http:" || url.protocol === "https:"
  } catch {
    return false
  }
}

function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function refreshMediaCatalog() {
  revalidateTag("media-catalog", { expire: 0 })
  revalidatePath("/admin/media")
  revalidatePath("/create", "layout")
}

// ---------------------------------------------------------------------------
// زاد الانتظار (waiting topics)
// ---------------------------------------------------------------------------

type TopicPayload = {
  id?: string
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
}

function parseTopic(formData: FormData): {
  data?: TopicPayload
  errors?: Record<string, string>
} {
  const errors: Record<string, string> = {}
  const category = text(formData, "category")
  const title = text(formData, "title")
  const body = text(formData, "body")
  const explanation = text(formData, "explanation")
  const attribution = text(formData, "attribution")
  const grade = text(formData, "grade")
  const reference = text(formData, "reference")
  const sourceName = text(formData, "sourceName")
  const sourceUrl = text(formData, "sourceUrl")
  const sortOrder = parseInteger(text(formData, "sortOrder"), 0)

  const limit = (key: string, value: string, label: string, max: number, required = true) => {
    if (required && !value) errors[key] = `${label} مطلوب.`
    else if (value.length > max) errors[key] = `${label} أطول من ${max} حرف.`
  }
  limit("category", category, "التصنيف", 80)
  limit("title", title, "العنوان", 300)
  limit("body", body, "نص الحديث", 4000)
  limit("explanation", explanation, "الشرح", 15000)
  limit("attribution", attribution, "التخريج", 120)
  limit("grade", grade, "الدرجة", 80)
  limit("reference", reference, "المراجع", 4000)
  limit("sourceName", sourceName, "اسم المصدر", 160)
  if (!sourceUrl) errors.sourceUrl = "رابط المصدر مطلوب."
  else if (sourceUrl.length > 1000 || !isHttpUrl(sourceUrl))
    errors.sourceUrl = "أدخل رابطًا صحيحًا يبدأ بـ https:// أو http://"
  if (!Number.isInteger(sortOrder) || sortOrder < -10000 || sortOrder > 10000)
    errors.sortOrder = "ترتيب غير صالح."

  if (Object.keys(errors).length) return { errors }
  return {
    data: {
      category,
      title,
      body,
      explanation,
      attribution,
      grade,
      reference,
      sourceName,
      sourceUrl,
      isActive: checkbox(formData, "isActive"),
      sortOrder,
    },
  }
}

export async function createTopicAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!(await requireAdmin())) return UNAUTHORIZED
  const parsed = parseTopic(formData)
  if (!parsed.data) return { fieldErrors: parsed.errors }

  const id = `topic-${randomBytes(6).toString("hex")}`
  const sql = getSql()
  await sql`
    INSERT INTO wird.waiting_topics
      (id, category, title, body, explanation, attribution, grade, reference,
       source_name, source_url, is_active, sort_order)
    VALUES
      (${id}, ${parsed.data.category}, ${parsed.data.title}, ${parsed.data.body},
       ${parsed.data.explanation}, ${parsed.data.attribution}, ${parsed.data.grade},
       ${parsed.data.reference}, ${parsed.data.sourceName}, ${parsed.data.sourceUrl},
       ${parsed.data.isActive}, ${parsed.data.sortOrder})
  `
  revalidatePath("/admin/topics")
  revalidatePath("/admin")
  return { success: "تم إضافة الموضوع بنجاح." }
}

export async function updateTopicAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!(await requireAdmin())) return UNAUTHORIZED
  const id = text(formData, "id")
  if (!id) return { error: "معرّف الموضوع غير موجود." }
  const parsed = parseTopic(formData)
  if (!parsed.data) return { fieldErrors: parsed.errors }

  const sql = getSql()
  const updated = await sql`
    UPDATE wird.waiting_topics SET
      category = ${parsed.data.category},
      title = ${parsed.data.title},
      body = ${parsed.data.body},
      explanation = ${parsed.data.explanation},
      attribution = ${parsed.data.attribution},
      grade = ${parsed.data.grade},
      reference = ${parsed.data.reference},
      source_name = ${parsed.data.sourceName},
      source_url = ${parsed.data.sourceUrl},
      is_active = ${parsed.data.isActive},
      sort_order = ${parsed.data.sortOrder},
      updated_at = now()
    WHERE id = ${id}
    RETURNING id
  `
  if (!updated.length) return { error: "الموضوع غير موجود." }
  revalidatePath("/admin/topics")
  revalidatePath("/admin")
  return { success: "تم حفظ الموضوع بنجاح." }
}

export async function deleteTopicAction(id: string): Promise<ActionState> {
  if (!(await requireAdmin())) return UNAUTHORIZED
  const value = typeof id === "string" ? id.trim() : ""
  if (!value) return { error: "معرّف الموضوع غير موجود." }
  const sql = getSql()
  await sql`DELETE FROM wird.waiting_topics WHERE id = ${value}`
  revalidatePath("/admin/topics")
  revalidatePath("/admin")
  return { success: "تم حذف الموضوع." }
}

export async function setTopicActiveAction(
  id: string,
  isActive: boolean
): Promise<ActionState> {
  if (!(await requireAdmin())) return UNAUTHORIZED
  const value = typeof id === "string" ? id.trim() : ""
  if (!value) return { error: "معرّف الموضوع غير موجود." }
  const sql = getSql()
  await sql`
    UPDATE wird.waiting_topics
    SET is_active = ${Boolean(isActive)}, updated_at = now()
    WHERE id = ${value}
  `
  revalidatePath("/admin/topics")
  revalidatePath("/admin")
  return { success: isActive ? "تم إظهار الموضوع." : "تم إخفاء الموضوع." }
}

// ---------------------------------------------------------------------------
// تصنيفات الوسائط
// ---------------------------------------------------------------------------

export async function createCategoryAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!(await requireAdmin())) return UNAUTHORIZED
  const id = text(formData, "id").toLowerCase()
  const label = text(formData, "label")
  const sortOrder = parseInteger(text(formData, "sortOrder"), 0)
  const fieldErrors: Record<string, string> = {}
  if (!CATEGORY_ID_PATTERN.test(id))
    fieldErrors.id = "المعرّف بحروف إنجليزية صغيرة وأرقام وشرطات (2–40 حرفًا)."
  if (!label || label.length > 60) fieldErrors.label = "الاسم مطلوب (حتى 60 حرفًا)."
  if (!Number.isInteger(sortOrder)) fieldErrors.sortOrder = "ترتيب غير صالح."
  if (Object.keys(fieldErrors).length) return { fieldErrors }

  const sql = getSql()
  const existing = await sql`SELECT 1 FROM wird.media_categories WHERE id = ${id}`
  if (existing.length) return { fieldErrors: { id: "هذا المعرّف مستخدم بالفعل." } }
  await sql`
    INSERT INTO wird.media_categories (id, label, sort_order)
    VALUES (${id}, ${label}, ${sortOrder})
  `
  revalidateTag("media-catalog", { expire: 0 })
  revalidatePath("/admin/media", "layout")
  revalidatePath("/admin")
  return { success: "تم إضافة التصنيف." }
}

export async function updateCategoryAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!(await requireAdmin())) return UNAUTHORIZED
  const id = text(formData, "id")
  const label = text(formData, "label")
  const sortOrder = parseInteger(text(formData, "sortOrder"), 0)
  const fieldErrors: Record<string, string> = {}
  if (!CATEGORY_ID_PATTERN.test(id))
    fieldErrors.id = "المعرّف بحروف إنجليزية صغيرة وأرقام وشرطات (2–40 حرفًا)."
  if (!label || label.length > 60) fieldErrors.label = "الاسم مطلوب (حتى 60 حرفًا)."
  if (!Number.isInteger(sortOrder)) fieldErrors.sortOrder = "ترتيب غير صالح."
  if (Object.keys(fieldErrors).length) return { fieldErrors }
  const sql = getSql()
  const updated = await sql`
    UPDATE wird.media_categories
    SET label = ${label}, sort_order = ${sortOrder}, updated_at = now()
    WHERE id = ${id}
    RETURNING id
  `
  if (!updated.length) return { error: "التصنيف غير موجود." }
  revalidateTag("media-catalog", { expire: 0 })
  revalidatePath("/admin/media", "layout")
  return { success: "تم حفظ التصنيف." }
}

export async function deleteCategoryAction(id: string): Promise<ActionState> {
  if (!(await requireAdmin())) return UNAUTHORIZED
  const value = typeof id === "string" ? id.trim() : ""
  if (!value) return { error: "معرّف التصنيف غير موجود." }
  const sql = getSql()
  const used = await sql`SELECT count(*)::int AS count FROM wird.media_assets WHERE category = ${value}`
  if (Number(used[0]?.count ?? 0) > 0) {
    return {
      error:
        "لا يمكن حذف تصنيف يحتوي على وسائط. انقل الوسائط أو احذفها أولًا.",
    }
  }
  await sql`DELETE FROM wird.media_categories WHERE id = ${value}`
  revalidateTag("media-catalog", { expire: 0 })
  revalidatePath("/admin/media", "layout")
  return { success: "تم حذف التصنيف." }
}

// ---------------------------------------------------------------------------
// مكتبة الوسائط
// ---------------------------------------------------------------------------

export async function createExternalMediaAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!(await requireAdmin())) return UNAUTHORIZED
  const label = text(formData, "label")
  const category = text(formData, "category")
  const type = text(formData, "type")
  const url = text(formData, "url")
  const durationRaw = text(formData, "duration")
  const sortOrder = parseInteger(text(formData, "sortOrder"), 0)
  const fieldErrors: Record<string, string> = {}

  if (!label || label.length > 120) fieldErrors.label = "الاسم مطلوب (حتى 120 حرفًا)."
  if (!category) fieldErrors.category = "اختر التصنيف."
  if (type !== "image" && type !== "video") fieldErrors.type = "نوع غير صالح."
  if (!url || url.length > 2000 || !isHttpUrl(url))
    fieldErrors.url = "أدخل رابطًا صحيحًا يبدأ بـ https:// أو http://"
  const duration = parseDuration(durationRaw)
  if (duration === "invalid") fieldErrors.duration = "المدة بالثواني (حتى 600)."
  if (!Number.isInteger(sortOrder)) fieldErrors.sortOrder = "ترتيب غير صالح."
  if (Object.keys(fieldErrors).length) return { fieldErrors }

  const sql = getSql()
  const cat = await sql`SELECT 1 FROM wird.media_categories WHERE id = ${category}`
  if (!cat.length) return { fieldErrors: { category: "التصنيف غير موجود." } }

  const id = `media-${randomBytes(8).toString("hex")}`
  await sql`
    INSERT INTO wird.media_assets
      (id, label, category, type, source_kind, src, duration, is_active, sort_order, status)
    VALUES
      (${id}, ${label}, ${category}, ${type}, 'url', ${url},
       ${type === "video" && duration !== "invalid" ? duration : null},
       ${checkbox(formData, "isActive")}, ${sortOrder}, 'ready')
  `
  refreshMediaCatalog()
  revalidatePath("/admin")
  return { success: "تمت إضافة الوسيط بنجاح." }
}

export async function updateMediaAssetAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!(await requireAdmin())) return UNAUTHORIZED
  const id = text(formData, "id")
  if (!EXISTING_MEDIA_ID_PATTERN.test(id)) return { error: "معرّف الوسيط غير صالح." }
  const label = text(formData, "label")
  const category = text(formData, "category")
  const url = text(formData, "url")
  const durationRaw = text(formData, "duration")
  const sortOrder = parseInteger(text(formData, "sortOrder"), 0)
  const fieldErrors: Record<string, string> = {}
  if (!label || label.length > 120) fieldErrors.label = "الاسم مطلوب (حتى 120 حرفًا)."
  if (!category) fieldErrors.category = "اختر التصنيف."
  if (!Number.isInteger(sortOrder)) fieldErrors.sortOrder = "ترتيب غير صالح."
  const duration = parseDuration(durationRaw)
  if (duration === "invalid") fieldErrors.duration = "المدة بالثواني (حتى 600)."
  if (Object.keys(fieldErrors).length) return { fieldErrors }

  const sql = getSql()
  const rows = await sql`
    SELECT source_kind, type FROM wird.media_assets WHERE id = ${id} LIMIT 1
  `
  if (!rows.length) return { error: "الوسيط غير موجود." }
  const row = rows[0] as { source_kind: string; type: string }
  const cat = await sql`SELECT 1 FROM wird.media_categories WHERE id = ${category}`
  if (!cat.length) return { fieldErrors: { category: "التصنيف غير موجود." } }

  if (row.source_kind === "url") {
    if (!url || url.length > 2000 || !isHttpUrl(url))
      return { fieldErrors: { url: "أدخل رابطًا صحيحًا يبدأ بـ https:// أو http://" } }
    await sql`
      UPDATE wird.media_assets SET
        label = ${label}, category = ${category}, src = ${url},
        duration = ${row.type === "video" && duration !== "invalid" ? duration : null},
        is_active = ${checkbox(formData, "isActive")}, sort_order = ${sortOrder},
        updated_at = now()
      WHERE id = ${id}
    `
  } else {
    await sql`
      UPDATE wird.media_assets SET
        label = ${label}, category = ${category},
        duration = ${row.type === "video" && duration !== "invalid" ? duration : null},
        is_active = ${checkbox(formData, "isActive")}, sort_order = ${sortOrder},
        updated_at = now()
      WHERE id = ${id}
    `
  }
  refreshMediaCatalog()
  revalidatePath("/admin")
  return { success: "تم حفظ الوسيط بنجاح." }
}

export async function setMediaActiveAction(
  id: string,
  isActive: boolean
): Promise<ActionState> {
  if (!(await requireAdmin())) return UNAUTHORIZED
  const value = typeof id === "string" ? id.trim() : ""
  if (!EXISTING_MEDIA_ID_PATTERN.test(value))
    return { error: "معرّف الوسيط غير صالح." }
  const sql = getSql()
  await sql`
    UPDATE wird.media_assets
    SET is_active = ${Boolean(isActive)}, updated_at = now()
    WHERE id = ${value}
  `
  refreshMediaCatalog()
  revalidatePath("/admin")
  return { success: isActive ? "تم إظهار الوسيط." : "تم إخفاء الوسيط." }
}

export async function deleteMediaAssetAction(id: string): Promise<ActionState> {
  if (!(await requireAdmin())) return UNAUTHORIZED
  const value = typeof id === "string" ? id.trim() : ""
  if (!EXISTING_MEDIA_ID_PATTERN.test(value))
    return { error: "معرّف الوسيط غير صالح." }
  const sql = getSql()
  await sql`DELETE FROM wird.media_assets WHERE id = ${value}`
  refreshMediaCatalog()
  revalidatePath("/admin")
  return { success: "تم حذف الوسيط." }
}

// ---------------------------------------------------------------------------
// إعدادات الموقع والتواصل
// ---------------------------------------------------------------------------

export async function saveSiteSettingsAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!(await requireAdmin())) return UNAUTHORIZED
  const email = text(formData, "contactEmail")
  const phone = text(formData, "contactPhone")
  const whatsapp = text(formData, "whatsapp")
  const announcement = text(formData, "announcement")
  const socials = Object.fromEntries(
    SOCIAL_KEYS.map((key) => [key, text(formData, `social_${key}`)])
  ) as SiteSettings["socials"]

  const fieldErrors: Record<string, string> = {}
  if (email && (!isEmail(email) || email.length > 254))
    fieldErrors.contactEmail = "أدخل بريدًا إلكترونيًا صحيحًا."
  if (phone.length > 40) fieldErrors.contactPhone = "رقم الهاتف طويل جدًا."
  if (whatsapp.length > 40) fieldErrors.whatsapp = "رقم واتساب طويل جدًا."
  if (announcement.length > 240) fieldErrors.announcement = "الإعلان أطول من 240 حرف."
  for (const key of SOCIAL_KEYS) {
    const value = socials[key]
    if (value && (value.length > 500 || !isHttpUrl(value)))
      fieldErrors[`social_${key}`] = "أدخل رابطًا صحيحًا يبدأ بـ https://"
  }
  if (Object.keys(fieldErrors).length) return { fieldErrors }

  const settings = normalizeSiteSettings({
    contactEmail: email,
    contactPhone: phone,
    whatsapp,
    announcement,
    socials,
  })
  const sql = getSql()
  const payload = JSON.stringify(settings)
  await sql`
    INSERT INTO wird.site_settings (key, value, updated_at)
    VALUES ('site', ${payload}::jsonb, now())
    ON CONFLICT (key) DO UPDATE SET
      value = EXCLUDED.value,
      updated_at = now()
  `
  revalidateTag("site-settings", { expire: 0 })
  revalidatePath("/", "layout")
  return { success: "تم حفظ إعدادات الموقع بنجاح." }
}
