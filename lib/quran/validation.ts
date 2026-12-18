export function parseChapterId(value: string | null): number | null {
  if (!value) return null;
  if (!/^\d{1,3}$/.test(value)) return null;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1 || n > 114) return null;
  return n;
}

export function parseVerseNumber(value: string | null): number | null {
  if (!value) return null;
  if (!/^\d{1,3}$/.test(value)) return null;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1 || n > 286) return null; // Al-Baqarah max
  return n;
}

export function parseReciterId(value: string | null): number | null {
  if (!value) return null;
  if (!/^\d{1,10}$/.test(value)) return null;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) return null;
  return n;
}
