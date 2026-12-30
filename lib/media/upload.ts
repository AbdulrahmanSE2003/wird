export const MEDIA_CHUNK_SIZE = 512 * 1024
export const MAX_IMAGE_BYTES = 20 * 1024 * 1024
export const MAX_VIDEO_BYTES = 80 * 1024 * 1024

export const ALLOWED_UPLOAD_MIMES: Record<string, "image" | "video"> = {
  "image/jpeg": "image",
  "image/png": "image",
  "image/webp": "image",
  "video/mp4": "video",
  "video/webm": "video",
}

export function mediaTypeFromMime(mime: string): "image" | "video" | null {
  return ALLOWED_UPLOAD_MIMES[mime] ?? null
}

export function maxBytesForType(type: "image" | "video") {
  return type === "image" ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES
}

export function maxBytesForMime(mime: string) {
  const type = mediaTypeFromMime(mime)
  return type ? maxBytesForType(type) : 0
}

export function chunkCountForSize(size: number) {
  return Math.max(1, Math.ceil(size / MEDIA_CHUNK_SIZE))
}

export function matchesMagicBytes(
  mime: string,
  bytes: Uint8Array
): boolean {
  const startsWith = (...values: number[]) =>
    values.every((value, index) => bytes[index] === value)
  const ascii = (start: number, text: string) =>
    text.split("").every((char, index) => bytes[start + index] === char.charCodeAt(0))
  switch (mime) {
    case "image/jpeg":
      return startsWith(0xff, 0xd8, 0xff)
    case "image/png":
      return startsWith(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)
    case "image/webp":
      return ascii(0, "RIFF") && ascii(8, "WEBP")
    case "video/webm":
      return startsWith(0x1a, 0x45, 0xdf, 0xa3)
    case "video/mp4":
      return ascii(4, "ftyp")
    default:
      return false
  }
}

export const MEDIA_ID_PATTERN = /^[a-z0-9][a-z0-9_-]{2,63}$/
/** Existing catalog ids may include legacy uppercase letters or spaces. */
export const EXISTING_MEDIA_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9 _-]{2,119}$/
export const CATEGORY_ID_PATTERN = /^[a-z0-9][a-z0-9_-]{1,39}$/
