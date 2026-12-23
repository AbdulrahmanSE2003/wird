export { cn } from "cn"

export function parsePositiveInt(
  raw: string | null,
  fallback: number,
  max: number
) {
  const n = Number(raw)
  if (!Number.isInteger(n) || n < 1) return fallback
  return Math.min(n, max)
}
