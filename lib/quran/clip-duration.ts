export const MAX_CLIP_DURATION_MS = 150_000

export type VerseTiming = { verseNumber: number; fromMs: number; toMs: number }

export function clipDuration(timings: VerseTiming[], from: number, to: number): number | null {
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < 1 || to < from) return null
  const byVerse = new Map(timings.map((timing) => [timing.verseNumber, timing]))
  let start = 0
  let previousEnd = 0
  for (let verse = from; verse <= to; verse++) {
    const timing = byVerse.get(verse)
    if (!timing || !Number.isFinite(timing.fromMs) || !Number.isFinite(timing.toMs) ||
        timing.fromMs < 0 || timing.toMs <= timing.fromMs ||
        (verse > from && timing.fromMs < previousEnd)) return null
    if (verse === from) start = timing.fromMs
    previousEnd = timing.toMs
  }
  return previousEnd - start
}

export function maxEndVerse(timings: VerseTiming[], from: number, verseCount: number): number | null {
  let max: number | null = null
  for (let to = from; to <= verseCount; to++) {
    const duration = clipDuration(timings, from, to)
    if (duration === null || duration > MAX_CLIP_DURATION_MS) break
    max = to
  }
  return max
}
