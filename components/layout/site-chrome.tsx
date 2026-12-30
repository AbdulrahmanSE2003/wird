"use client"

import { usePathname } from "next/navigation"
import { Navbar } from "./navbar"
import { Footer } from "./footer"
import type { SiteSettings } from "@/lib/site"

export function SiteChrome({
  position,
  settings,
}: {
  position: "header" | "footer"
  settings: SiteSettings
}) {
  const pathname = usePathname()
  if (
    pathname === "/create" ||
    pathname.startsWith("/create/") ||
    pathname === "/admin" ||
    pathname.startsWith("/admin/")
  ) {
    return null
  }
  return position === "header" ? <Navbar /> : <Footer settings={settings} />
}
