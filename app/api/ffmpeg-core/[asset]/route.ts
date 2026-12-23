import { createReadStream } from "node:fs"
import { stat } from "node:fs/promises"
import path from "node:path"
import { Readable } from "node:stream"
import { NextResponse } from "next/server"

export const runtime = "nodejs"
export async function GET(_request: Request, { params }: { params: Promise<{ asset: string }> }) {
  const { asset } = await params
  const files: Record<string, string> = {
    "ffmpeg-core.js": "node_modules/@ffmpeg/core/dist/esm/ffmpeg-core.js",
    "ffmpeg-core.wasm": "node_modules/@ffmpeg/core/dist/esm/ffmpeg-core.wasm",
    "amiri-quran.woff2": "node_modules/@fontsource/amiri-quran/files/amiri-quran-arabic-400-normal.woff2",
    "amiri.woff2": "node_modules/@fontsource/amiri/files/amiri-arabic-400-normal.woff2",
  }
  if (!Object.hasOwn(files, asset)) return new NextResponse(null, { status: 404 })
  const file = path.join(process.cwd(), files[asset])
  const info = await stat(file)
  const stream = Readable.toWeb(createReadStream(file)) as ReadableStream<Uint8Array>
  return new NextResponse(stream, { headers: { "Content-Type": asset.endsWith(".wasm") ? "application/wasm" : asset.endsWith(".woff2") ? "font/woff2" : "text/javascript", "Content-Length": String(info.size), "Cache-Control": "public, max-age=86400" } })
}
