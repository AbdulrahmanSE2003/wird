const ARABIC_LOCALE = "ar-EG"

const digitFormatters = new Map<number, Intl.NumberFormat>()

function digitsFormatter(minimumIntegerDigits: number) {
  let formatter = digitFormatters.get(minimumIntegerDigits)
  if (!formatter) {
    formatter = new Intl.NumberFormat(ARABIC_LOCALE, {
      minimumIntegerDigits,
      useGrouping: false,
    })
    digitFormatters.set(minimumIntegerDigits, formatter)
  }
  return formatter
}

/** Format a number using Arabic-Indic digits consistently across the app. */
export function formatNumber(
  value: number | string,
  options?: Intl.NumberFormatOptions
) {
  const numeric = typeof value === "number" ? value : Number(value)
  if (!Number.isFinite(numeric)) return String(value)
  return new Intl.NumberFormat(ARABIC_LOCALE, options).format(numeric)
}

/** Format an integer with leading zeroes, e.g. 3 -> ٠٣. */
export function formatPaddedNumber(value: number, minimumIntegerDigits = 2) {
  return digitsFormatter(minimumIntegerDigits).format(value)
}

/** Format a decimal with a fixed number of fraction digits. */
export function formatDecimal(value: number, fractionDigits = 1) {
  if (!Number.isFinite(value)) return "—"
  return new Intl.NumberFormat(ARABIC_LOCALE, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value)
}

/** Format a percentage value expressed on a 0–100 scale. */
export function formatPercent(value: number) {
  if (!Number.isFinite(value)) return "—"
  return `${formatNumber(Math.round(value))}٪`
}

/** Format a clock duration as Arabic-Indic mm:ss. */
export function formatClock(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(Number.isFinite(totalSeconds) ? totalSeconds : 0))
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${formatPaddedNumber(minutes)}:${formatPaddedNumber(seconds)}`
}

/** Format bytes into megabytes with Arabic units. */
export function formatFileSize(bytes: number, fractionDigits = 1) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "—"
  return `${formatDecimal(bytes / (1024 * 1024), fractionDigits)} م.ب`
}
