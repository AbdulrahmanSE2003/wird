import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.1.8"],
  outputFileTracingIncludes: {
    "/api/ffmpeg-core/*": ["./node_modules/@ffmpeg/core/dist/esm/ffmpeg-core.js", "./node_modules/@ffmpeg/core/dist/esm/ffmpeg-core.wasm", "./node_modules/@fontsource/amiri/files/amiri-arabic-400-normal.woff2", "./node_modules/@fontsource/amiri-quran/files/amiri-quran-arabic-400-normal.woff2"],
  },
}

export default nextConfig
