import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.1.8"],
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
