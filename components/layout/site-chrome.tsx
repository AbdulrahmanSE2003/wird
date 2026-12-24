"use client"

import { usePathname } from "next/navigation"
import { Navbar } from "./navbar"
import { Footer } from "./footer"

export function SiteChrome({ position }: { position: "header" | "footer" }) {
  const pathname = usePathname()
  if (pathname === "/create" || pathname.startsWith("/create/")) return null
  return position === "header" ? <Navbar /> : <Footer />
}
