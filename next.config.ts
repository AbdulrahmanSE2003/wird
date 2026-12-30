import type { NextConfig } from "next"

const isProd = process.env.NODE_ENV === "production"

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  },
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  ...(isProd
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains; preload",
        },
      ]
    : []),
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  allowedDevOrigins: ["192.168.1.8"],
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ]
  },
  outputFileTracingIncludes: {
    "/api/ffmpeg-core/*": [
      "./node_modules/@fontsource/tajawal/files/tajawal-arabic-*-normal.woff2",
      "./node_modules/@fontsource/noto-sans-arabic/files/noto-sans-arabic-arabic-*-normal.woff2",
      "./node_modules/@fontsource/cairo/files/cairo-arabic-*-normal.woff2",
      "./node_modules/@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-*-normal.woff2",
      "./node_modules/@fontsource/amiri/files/amiri-arabic-*-normal.woff2",
      "./node_modules/@fontsource/noto-naskh-arabic/files/noto-naskh-arabic-arabic-*-normal.woff2",
      "./node_modules/@fontsource/scheherazade-new/files/scheherazade-new-arabic-*-normal.woff2",
      "./node_modules/@ffmpeg/core/dist/esm/ffmpeg-core.js",
      "./node_modules/@ffmpeg/core/dist/esm/ffmpeg-core.wasm",
      "./node_modules/@fontsource/amiri/files/amiri-arabic-400-normal.woff2",
      "./node_modules/@fontsource/noto-naskh-arabic/files/noto-naskh-arabic-arabic-400-normal.woff2",
      "./node_modules/@fontsource/scheherazade-new/files/scheherazade-new-arabic-400-normal.woff2",
      "./node_modules/@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-600-normal.woff2",
      "./node_modules/@fontsource/amiri-quran/files/amiri-quran-arabic-400-normal.woff2",
    ],
  },
}

export default nextConfig
