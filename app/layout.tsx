import type { Metadata } from "next"
import { Amiri, IBM_Plex_Sans_Arabic } from "next/font/google"

import "./globals.css"
import "lenis/dist/lenis.css"
import "@fontsource/amiri-quran/arabic-400.css"
import "@fontsource/amiri/arabic-400.css"
import "@fontsource/noto-naskh-arabic/arabic-400.css"
import "@fontsource/scheherazade-new/arabic-400.css"
import "@fontsource/ibm-plex-sans-arabic/arabic-600.css"
import "@fontsource/ibm-plex-sans-arabic/arabic-400.css"
import "@fontsource/ibm-plex-sans-arabic/arabic-700.css"
import "@fontsource/tajawal/arabic-400.css"
import "@fontsource/tajawal/arabic-700.css"
import "@fontsource/noto-sans-arabic/arabic-400.css"
import "@fontsource/noto-sans-arabic/arabic-700.css"
import "@fontsource/cairo/arabic-400.css"
import "@fontsource/cairo/arabic-700.css"
import "@fontsource/amiri/arabic-700.css"
import "@fontsource/noto-naskh-arabic/arabic-700.css"
import "@fontsource/scheherazade-new/arabic-700.css"
import { ThemeProvider } from "@/components/theme-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { SiteChrome } from "@/components/layout/site-chrome"
import { AppToaster } from "@/components/layout/app-toaster"
import SmoothScroll from "@/components/SmoothScroll"

const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
})

const amiriQuran = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-quran",
  display: "swap",
})

export const metadata: Metadata = {
  title: "وِرْد — صانع مقاطع القرآن الكريم",
  description:
    "أداة عربية بسيطة لتصميم فيديوهات تلاوة قرآنية عمودية متوافقة مع ريلز وتيك توك وشورتس. اختر القارئ والآيات والخلفية، ثم صدّر المقطع مباشرة من متصفحك.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={cn(
        "font-sans antialiased",
        ibmPlexSansArabic.variable,
        amiriQuran.variable
      )}
    >
      <body>
        <ThemeProvider defaultTheme="light" enableSystem={false}>
          <TooltipProvider delayDuration={300}>
            <SiteChrome position="header" />
            <SmoothScroll>{children}</SmoothScroll>
            <SiteChrome position="footer" />
            <AppToaster />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
