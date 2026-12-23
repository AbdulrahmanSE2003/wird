import type { Metadata } from "next"
import { IBM_Plex_Sans_Arabic, Amiri } from "next/font/google"

import "./globals.css"
import "@fontsource/amiri-quran/arabic-400.css"
import "@fontsource/amiri/arabic-400.css"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils"
import { Navbar } from "@/components/layout/navbar"
import { Footer } from "@/components/layout/footer"
import { Toaster } from "sonner"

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
          <Navbar />
          <main>{children}</main>
          <Footer />
          <Toaster dir="rtl" position="top-center" richColors />
        </ThemeProvider>
      </body>
    </html>
  )
}
