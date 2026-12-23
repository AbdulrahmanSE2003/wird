const transientNetworkCodes = new Set([
  "EAI_AGAIN", "ECONNRESET", "ECONNREFUSED", "ETIMEDOUT", "UND_ERR_CONNECT_TIMEOUT", "UND_ERR_SOCKET",
])

function networkCode(error: unknown): string | undefined {
  let current: unknown = error
  for (let depth = 0; current && typeof current === "object" && depth < 5; depth++) {
    const value = current as { code?: unknown; sourceError?: unknown; cause?: unknown }
    if (typeof value.code === "string") return value.code
    current = value.sourceError ?? value.cause
  }
}

/** Retry only transient network failures, and only for explicitly read-only operations. */
export async function readWithRetry<T>(operation: () => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await operation()
    } catch (error) {
      const code = networkCode(error)
      if (!code || !transientNetworkCodes.has(code) || attempt >= 2) {
        console.warn("Database read failed", { code: code ?? "unknown" })
        throw error
      }
      await new Promise((resolve) => setTimeout(resolve, 250 * 2 ** attempt))
    }
  }
}
