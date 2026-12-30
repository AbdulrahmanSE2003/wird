import "server-only"

import { unstable_cache } from "next/cache"
import { dbConfigured, getSql } from "@/lib/db"
import {
  DEFAULT_SITE_SETTINGS,
  normalizeSiteSettings,
  type SiteSettings,
} from "@/lib/site"
import { readWithRetry } from "@/lib/db/read-with-retry"

async function loadSiteSettings(): Promise<SiteSettings> {
  if (!dbConfigured()) return DEFAULT_SITE_SETTINGS
  try {
    const sql = getSql()
    const rows = await readWithRetry(
      () =>
        sql`SELECT value FROM wird.site_settings WHERE key = 'site' LIMIT 1`
    )
    if (!rows.length) return DEFAULT_SITE_SETTINGS
    return normalizeSiteSettings(rows[0].value)
  } catch (error) {
    console.warn(
      "Could not load site settings",
      error instanceof Error ? error.message : "unknown error"
    )
    return DEFAULT_SITE_SETTINGS
  }
}

export const getPublicSiteSettings = unstable_cache(
  loadSiteSettings,
  ["public-site-settings-v1"],
  { revalidate: 3600, tags: ["site-settings"] }
)

export async function getSiteSettingsForAdmin(): Promise<SiteSettings> {
  return loadSiteSettings()
}
