import type { MetadataRoute } from "next"
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from "@/lib/site"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} — ${SITE_TAGLINE}`,
    short_name: SITE_NAME,
    description: SITE_DESCRIPTION,
    dir: "rtl",
    lang: "ar",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f6f1e6",
    theme_color: "#5f694f",
    categories: ["education", "photo", "video"],
    icons: [
      {
        src: "/icon.jpeg",
        sizes: "1024x1024",
        type: "image/jpeg",
        purpose: "any",
      },
      {
        src: "/icon.jpeg",
        sizes: "1024x1024",
        type: "image/jpeg",
        purpose: "maskable",
      },
    ],
  }
}
