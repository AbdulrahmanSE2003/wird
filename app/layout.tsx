import type { Metadata, Viewport } from "next"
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
import { AnnouncementBar } from "@/components/layout/announcement-bar"
import { AppToaster } from "@/components/layout/app-toaster"
import SmoothScroll from "@/components/SmoothScroll"
import { JsonLd } from "@/components/seo/json-ld"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { Analytics } from "@vercel/analytics/next"
import { getPublicSiteSettings } from "@/lib/settings/queries"
import {
  getSiteUrl,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
} from "@/lib/site"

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

const siteUrl = getSiteUrl()

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SITE_NAME} | ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: siteUrl }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "education",
  keywords: [
    "مقاطع قرآنية",
    "تلاوة القرآن",
    "فيديو قرآن",
    "ريلز قرآنية",
    "تيك توك قرآن",
    "شورتس قرآن",
    "صناعة فيديو قرآني",
    "زاد الانتظار",
    "تفسير القرآن",
    "خطوط قرآنية",
    "وِرْد",
    "Quran video maker",
  ],
  alternates: {
    languages: {
      "ar-SA": "/",
    },
  },
  openGraph: {
    type: "website",
    locale: "ar_SA",
    siteName: SITE_NAME,
    url: siteUrl,
    title: `${SITE_NAME} | ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} — ${SITE_TAGLINE}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    images: ["/opengraph-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  manifest: "/manifest.webmanifest",
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f1e6" },
    { media: "(prefers-color-scheme: dark)", color: "#1d1914" },
  ],
  colorScheme: "light dark",
  width: "device-width",
  initialScale: 1,
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const settings = await getPublicSiteSettings()
  const organizationLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    alternateName: "Wird",
    url: siteUrl,
    logo: `${siteUrl}/images/logo.jpeg`,
    description: SITE_DESCRIPTION,
    email: settings.contactEmail || undefined,
    telephone: settings.contactPhone || undefined,
    sameAs: Object.values(settings.socials).filter(Boolean),
  }
  const websiteLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    alternateName: "Wird",
    url: siteUrl,
    inLanguage: "ar",
    description: SITE_DESCRIPTION,
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/images/logo.jpeg`,
      },
    },
  }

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
      <body className="flex min-h-dvh flex-col bg-surface text-on-surface">
        <JsonLd data={organizationLd} />
        <JsonLd data={websiteLd} />
        <ThemeProvider defaultTheme="light" enableSystem={false}>
          <TooltipProvider delayDuration={300}>
            <AnnouncementBar text={settings.announcement} />
            <SiteChrome position="header" settings={settings} />
            <SmoothScroll>
              <div className="flex min-h-dvh flex-1 flex-col">{children}</div>
            </SmoothScroll>
            <SiteChrome position="footer" settings={settings} />
            <AppToaster />
            <SpeedInsights />
            <Analytics />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
