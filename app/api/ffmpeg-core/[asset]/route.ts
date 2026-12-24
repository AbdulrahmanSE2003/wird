import { createReadStream } from "node:fs"
import { stat } from "node:fs/promises"
import path from "node:path"
import { Readable } from "node:stream"
import { NextResponse } from "next/server"

export const runtime = "nodejs"
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ asset: string }> }
) {
  const { asset } = await params
  const files: Record<string, string> = {
    "ffmpeg-core.js": "node_modules/@ffmpeg/core/dist/esm/ffmpeg-core.js",
    "ffmpeg-core.wasm": "node_modules/@ffmpeg/core/dist/esm/ffmpeg-core.wasm",
    "amiri-quran.woff2":
      "node_modules/@fontsource/amiri-quran/files/amiri-quran-arabic-400-normal.woff2",
    "naskh.woff2":
      "node_modules/@fontsource/noto-naskh-arabic/files/noto-naskh-arabic-arabic-400-normal.woff2",
    "scheherazade.woff2":
      "node_modules/@fontsource/scheherazade-new/files/scheherazade-new-arabic-400-normal.woff2",
    "ibm.woff2":
      "node_modules/@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-600-normal.woff2",
    "tajawal-400.woff2":
      "node_modules/@fontsource/tajawal/files/tajawal-arabic-400-normal.woff2",
    "tajawal-700.woff2":
      "node_modules/@fontsource/tajawal/files/tajawal-arabic-700-normal.woff2",
    "noto-sans-400.woff2":
      "node_modules/@fontsource/noto-sans-arabic/files/noto-sans-arabic-arabic-400-normal.woff2",
    "noto-sans-700.woff2":
      "node_modules/@fontsource/noto-sans-arabic/files/noto-sans-arabic-arabic-700-normal.woff2",
    "cairo-400.woff2":
      "node_modules/@fontsource/cairo/files/cairo-arabic-400-normal.woff2",
    "cairo-700.woff2":
      "node_modules/@fontsource/cairo/files/cairo-arabic-700-normal.woff2",
    "ibm-400.woff2":
      "node_modules/@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-400-normal.woff2",
    "ibm-700.woff2":
      "node_modules/@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-700-normal.woff2",
    "amiri-700.woff2":
      "node_modules/@fontsource/amiri/files/amiri-arabic-700-normal.woff2",
    "naskh-700.woff2":
      "node_modules/@fontsource/noto-naskh-arabic/files/noto-naskh-arabic-arabic-700-normal.woff2",
    "scheherazade-700.woff2":
      "node_modules/@fontsource/scheherazade-new/files/scheherazade-new-arabic-700-normal.woff2",
    "amiri.woff2":
      "node_modules/@fontsource/amiri/files/amiri-arabic-400-normal.woff2",
  }
  if (!Object.hasOwn(files, asset))
    return new NextResponse(null, { status: 404 })
  const file = path.join(process.cwd(), files[asset])
  const info = await stat(file)
  const stream = Readable.toWeb(
    createReadStream(file)
  ) as ReadableStream<Uint8Array>
  return new NextResponse(stream, {
    headers: {
      "Content-Type": asset.endsWith(".wasm")
        ? "application/wasm"
        : asset.endsWith(".woff2")
          ? "font/woff2"
          : "text/javascript",
      "Content-Length": String(info.size),
      "Cache-Control": "public, max-age=86400",
    },
  })
}
