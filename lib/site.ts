export const SITE_NAME = "وِرْد"
export const SITE_NAME_EN = "Wird"
export const SITE_TAGLINE = "مقاطع تلاوة قرآنية بهدوء وإتقان"
export const SITE_DESCRIPTION =
  "وِرْد أداة عربية مجانية لإنشاء مقاطع تلاوة قرآنية ، مع خطوط قرآنية أنيقة وتفسير ميسر ومكتبة خلفيات هادئة، وتصدير مباشر من متصفحك دون تسجيل."

export const SOCIAL_KEYS = [
  "x",
  "instagram",
  "youtube",
  "telegram",
  "tiktok",
  "facebook",
] as const

export type SocialKey = (typeof SOCIAL_KEYS)[number]

export const SOCIAL_LABELS: Record<SocialKey, string> = {
  x: "منصة X",
  instagram: "إنستغرام",
  youtube: "يوتيوب",
  telegram: "تيليجرام",
  tiktok: "تيك توك",
  facebook: "فيسبوك",
}

export type SiteSettings = {
  contactEmail: string
  contactPhone: string
  whatsapp: string
  socials: Record<SocialKey, string>
  announcement: string
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  contactEmail: "contact@wird.app",
  contactPhone: "",
  whatsapp: "",
  socials: {
    x: "",
    instagram: "",
    youtube: "",
    telegram: "",
    tiktok: "",
    facebook: "",
  },
  announcement: "",
}

export function normalizeSiteSettings(value: unknown): SiteSettings {
  const raw =
    value && typeof value === "object" ? (value as Record<string, unknown>) : {}
  const rawSocials =
    raw.socials && typeof raw.socials === "object"
      ? (raw.socials as Record<string, unknown>)
      : {}
  const text = (input: unknown, fallback = "") =>
    typeof input === "string" ? input.trim() : fallback
  const socials = Object.fromEntries(
    SOCIAL_KEYS.map((key) => [key, text(rawSocials[key])])
  ) as Record<SocialKey, string>
  return {
    contactEmail: text(raw.contactEmail, DEFAULT_SITE_SETTINGS.contactEmail),
    contactPhone: text(raw.contactPhone),
    whatsapp: text(raw.whatsapp),
    socials,
    announcement: text(raw.announcement),
  }
}

export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim()
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, "")
  }
  return "https://wird.app"
}

export function absoluteUrl(path = "/"): string {
  const base = getSiteUrl()
  if (!path || path === "/") return base
  return `${base}${path.startsWith("/") ? path : `/${path}`}`
}

export function whatsappHref(value: string): string {
  const digits = value.replace(/[^\d]/g, "")
  if (!digits) return ""
  return `https://wa.me/${digits}`
}
