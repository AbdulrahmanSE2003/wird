// Normalize only tiny overlaps that occur after the last source word.
export function prepareSourceVerses(chapter, entries) {
  const verses = []
  for (const [index, entry] of entries.entries()) {
    const start = entry.timestamp_from
    const end = entry.timestamp_to
    if (
      entry.verse_key !== `${chapter}:${index + 1}` ||
      !Number.isInteger(start) ||
      !Number.isInteger(end) ||
      start < 0 ||
      end <= start ||
      !Array.isArray(entry.segments) ||
      !entry.segments.length ||
      entry.segments.some(
        (word) =>
          !Array.isArray(word) ||
          !Number.isInteger(word[1]) ||
          !Number.isInteger(word[2]) ||
          word[1] < start ||
          word[2] < word[1] ||
          word[2] > end
      )
    )
      throw new Error(
        `Chapter ${chapter}, verse ${index + 1}: invalid source data`
      )
    const previous = verses.at(-1)
    if (previous && start < previous.to_ms) {
      const overlap = previous.to_ms - start
      const lastWordEnd = Math.max(...previous.segments.map((word) => word[2]))
      if (overlap > 100 || lastWordEnd > start || start <= previous.from_ms)
        throw new Error(
          `Chapter ${chapter}, verses ${index}–${index + 1}: overlapping speech or uncertain boundary`
        )
      previous.to_ms = start
      previous.duration_ms = start - previous.from_ms
    }
    verses.push({
      verse_number: index + 1,
      verse_key: entry.verse_key,
      from_ms: start,
      to_ms: end,
      duration_ms: end - start,
      segments: entry.segments,
    })
  }
  return verses
}
