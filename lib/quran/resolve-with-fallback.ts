/**
 * Wraps an async data-fetching function in a consistent try/catch.
 * Returns { data, error } so callers can handle loading/error states uniformly.
 * Avoids repeating try/catch boilerplate across Server Components.
 */
export async function resolveWithFallback<T>(
  fn: () => Promise<T>,
  fallback: T | null = null
): Promise<{ data: T | null; error: string | null }> {
  try {
    const data = await fn()
    return { data, error: null }
  } catch (err) {
    return {
      data: fallback,
      error: err instanceof Error ? err.message : "Unknown error",
    }
  }
}
