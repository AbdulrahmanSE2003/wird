"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"
import {
  clearAdminSessionCookie,
  clearLoginAttempts,
  createSessionToken,
  getLoginLock,
  isAdminConfigured,
  recordLoginFailure,
  setAdminSessionCookie,
  verifyAdminPassword,
} from "@/lib/admin/auth"

export type LoginState = { error?: string }

function clientIp(forwardedFor: string | null, realIp: string | null) {
  const fromHeader = forwardedFor?.split(",")[0]?.trim()
  return fromHeader || realIp?.trim() || "local"
}

function safeNextPath(value: FormDataEntryValue | null): string {
  if (typeof value !== "string") return "/admin"
  if (!value.startsWith("/admin") || value.startsWith("//")) return "/admin"
  if (value.startsWith("/admin/login")) return "/admin"
  return value
}

export async function loginAction(
  _previous: LoginState,
  formData: FormData
): Promise<LoginState> {
  if (!isAdminConfigured()) {
    return {
      error:
        "إعدادات الدخول غير مكتملة على الخادم. تأكد من ADMIN_EMAIL و ADMIN_PASSWORD_HASH و ADMIN_SESSION_SECRET.",
    }
  }
  const email = String(formData.get("email") ?? "").trim()
  const password = String(formData.get("password") ?? "")
  const next = safeNextPath(formData.get("next"))
  if (!email || !password) {
    return { error: "أدخل البريد الإلكتروني وكلمة المرور." }
  }
  if (password.length > 512 || email.length > 254) {
    return { error: "بيانات الدخول غير صحيحة." }
  }

  const headerStore = await headers()
  const ip = clientIp(
    headerStore.get("x-forwarded-for"),
    headerStore.get("x-real-ip")
  )
  const lock = await getLoginLock(ip)
  if (lock.locked) {
    return {
      error: `تم إيقاف المحاولات مؤقتًا. حاول مرة أخرى بعد ${lock.minutesLeft} دقيقة.`,
    }
  }

  const valid = await verifyAdminPassword(email, password)
  if (!valid) {
    await recordLoginFailure(ip)
    return { error: "بيانات الدخول غير صحيحة." }
  }

  const token = createSessionToken(email)
  if (!token) return { error: "تعذر إنشاء الجلسة. راجع إعدادات الخادم." }
  await clearLoginAttempts(ip)
  await setAdminSessionCookie(token)
  redirect(next)
}

export async function logoutAction() {
  await clearAdminSessionCookie()
  redirect("/admin/login")
}
