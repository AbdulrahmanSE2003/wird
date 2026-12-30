import "server-only"

import {
  createHash,
  createHmac,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto"
import { promisify } from "node:util"
import { cookies } from "next/headers"
import { dbConfigured, getSql } from "@/lib/db"

const scrypt = promisify(scryptCallback)

export const ADMIN_COOKIE_NAME = "wird_admin_session"
const SESSION_TTL_SECONDS = 60 * 60 * 8
const MAX_LOGIN_ATTEMPTS = 5
const LOCK_MINUTES = 15

type SessionPayload = {
  sub: string
  iat: number
  exp: number
}

export type AdminSession = {
  email: string
  expiresAt: number
}

function normalizeEmail(value: string) {
  return value.trim().toLowerCase()
}

function getSessionSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim()
  if (!secret || secret.length < 24) return null
  return secret
}

export function isAdminConfigured(): boolean {
  return Boolean(
    process.env.ADMIN_EMAIL?.trim() &&
      process.env.ADMIN_PASSWORD_HASH?.trim() &&
      getSessionSecret()
  )
}

export function adminEmail(): string | null {
  const email = process.env.ADMIN_EMAIL?.trim()
  return email ? normalizeEmail(email) : null
}

export async function verifyAdminPassword(
  email: string,
  password: string
): Promise<boolean> {
  const configuredEmail = adminEmail()
  const hash = process.env.ADMIN_PASSWORD_HASH?.trim()
  if (!configuredEmail || !hash) return false

  const parts = hash.split("$")
  const passwordValid =
    parts.length === 3 &&
    parts[0] === "scrypt" &&
    parts[1].length > 0 &&
    parts[2].length > 0
  const expected = passwordValid ? Buffer.from(parts[2], "base64url") : Buffer.alloc(64)
  const salt = passwordValid ? Buffer.from(parts[1], "base64url") : Buffer.alloc(16)

  // Always run scrypt so unknown emails and malformed hashes take the same time.
  let derived: Buffer
  try {
    derived = (await scrypt(password, salt, 64)) as Buffer
  } catch {
    return false
  }
  const passwordOk =
    passwordValid &&
    expected.length === derived.length &&
    timingSafeEqual(expected, derived)

  const providedEmailDigest = createHash("sha256")
    .update(normalizeEmail(email))
    .digest()
  const configuredEmailDigest = createHash("sha256")
    .update(configuredEmail)
    .digest()
  const emailOk = timingSafeEqual(providedEmailDigest, configuredEmailDigest)

  return passwordOk && emailOk
}

function sign(value: string, secret: string): string {
  return createHmac("sha256", secret).update(value).digest("base64url")
}

export function createSessionToken(email: string): string | null {
  const secret = getSessionSecret()
  if (!secret) return null
  const now = Math.floor(Date.now() / 1000)
  const payload: SessionPayload = {
    sub: normalizeEmail(email),
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  }
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url")
  return `${encoded}.${sign(encoded, secret)}`
}

export function verifySessionToken(token: string | undefined): AdminSession | null {
  if (!token) return null
  const secret = getSessionSecret()
  const configuredEmail = adminEmail()
  if (!secret || !configuredEmail) return null
  const [encoded, signature, extra] = token.split(".")
  if (!encoded || !signature || extra) return null
  const expectedSignature = sign(encoded, secret)
  const providedBuffer = Buffer.from(signature)
  const expectedBuffer = Buffer.from(expectedSignature)
  if (
    providedBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(providedBuffer, expectedBuffer)
  ) {
    return null
  }
  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as Partial<SessionPayload>
    if (
      typeof payload.sub !== "string" ||
      typeof payload.exp !== "number" ||
      payload.sub !== configuredEmail
    ) {
      return null
    }
    const now = Math.floor(Date.now() / 1000)
    if (payload.exp <= now) return null
    return { email: payload.sub, expiresAt: payload.exp * 1000 }
  } catch {
    return null
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const store = await cookies()
  return verifySessionToken(store.get(ADMIN_COOKIE_NAME)?.value)
}

export async function setAdminSessionCookie(token: string) {
  const store = await cookies()
  store.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
    priority: "high",
  })
}

export async function clearAdminSessionCookie() {
  const store = await cookies()
  store.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  })
}

function attemptKey(ip: string): string {
  const secret = getSessionSecret() ?? "wird-admin-rate-limit"
  return createHash("sha256")
    .update(`${secret}:${ip || "unknown"}`)
    .digest("hex")
    .slice(0, 40)
}

export async function getLoginLock(ip: string): Promise<{
  locked: boolean
  minutesLeft: number
}> {
  if (!dbConfigured()) return { locked: false, minutesLeft: 0 }
  try {
    const sql = getSql()
    const rows = await sql`
      SELECT attempts, locked_until
      FROM wird.admin_login_attempts
      WHERE key = ${attemptKey(ip)}
      LIMIT 1
    `
    const lockedUntil = rows[0]?.locked_until
      ? new Date(rows[0].locked_until as string)
      : null
    if (lockedUntil && lockedUntil.getTime() > Date.now()) {
      return {
        locked: true,
        minutesLeft: Math.max(
          1,
          Math.ceil((lockedUntil.getTime() - Date.now()) / 60000)
        ),
      }
    }
    return { locked: false, minutesLeft: 0 }
  } catch {
    return { locked: false, minutesLeft: 0 }
  }
}

export async function recordLoginFailure(ip: string): Promise<void> {
  if (!dbConfigured()) return
  try {
    const sql = getSql()
    const key = attemptKey(ip)
    const rows = await sql`
      SELECT attempts, locked_until
      FROM wird.admin_login_attempts
      WHERE key = ${key}
      LIMIT 1
    `
    const now = Date.now()
    const previousLock = rows[0]?.locked_until
      ? new Date(rows[0].locked_until as string).getTime()
      : 0
    const expiredLock = previousLock > 0 && previousLock <= now
    const previousAttempts = expiredLock ? 0 : Number(rows[0]?.attempts ?? 0)
    const attempts = previousAttempts + 1
    const lockedUntil =
      attempts >= MAX_LOGIN_ATTEMPTS
        ? new Date(now + LOCK_MINUTES * 60_000).toISOString()
        : null
    await sql`
      INSERT INTO wird.admin_login_attempts (key, attempts, locked_until, updated_at)
      VALUES (${key}, ${attempts}, ${lockedUntil}, now())
      ON CONFLICT (key) DO UPDATE SET
        attempts = EXCLUDED.attempts,
        locked_until = EXCLUDED.locked_until,
        updated_at = now()
    `
  } catch (error) {
    console.warn(
      "Could not record login failure",
      error instanceof Error ? error.message : "unknown error"
    )
  }
}

export async function clearLoginAttempts(ip: string): Promise<void> {
  if (!dbConfigured()) return
  try {
    const sql = getSql()
    await sql`DELETE FROM wird.admin_login_attempts WHERE key = ${attemptKey(ip)}`
  } catch {
    // Best effort; a successful login should still continue.
  }
}

export function createCryptoId(prefix: string): string {
  return `${prefix}-${randomBytes(8).toString("hex")}`
}

/** Rejects cross-site browser mutations on admin API routes. */
export function isSameOriginRequest(request: Request): boolean {
  const fetchSite = request.headers.get("sec-fetch-site")
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "same-site" && fetchSite !== "none") {
    return false
  }
  const origin = request.headers.get("origin")
  if (!origin) return true
  const host = request.headers.get("host")
  if (!host) return false
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}
