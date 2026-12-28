import { getQfConfig } from "./config";

type TokenCache = { token: string; expiresAt: number; scopeKey: string };
let tokenCache: TokenCache | undefined;

// New Backend/server apps use granular scopes (not "content"). Request only scopes we call.
const DEFAULT_SCOPES = [
  "content.quran.read",
  "content.audio.read",
  "content.metadata.read",
  "content.sync.read",
];

export class QfApiError extends Error {
  status: number;
  body: unknown;
  constructor(message: string, status: number, body: unknown) {
    super(message);
    this.name = "QfApiError";
    this.status = status;
    this.body = body;
  }
}

async function getAccessToken(scopes: string[] = DEFAULT_SCOPES): Promise<string> {
  const { clientId, clientSecret, oauthBase } = getQfConfig();
  if (!clientId || !clientSecret) {
    throw new Error("QF_CLIENT_ID/QF_CLIENT_SECRET are not configured");
  }
  const scopeKey = [...scopes].sort().join(" ");
  const now = Date.now();
  if (tokenCache && tokenCache.scopeKey === scopeKey && tokenCache.expiresAt > now + 30_000) {
    return tokenCache.token;
  }

  const body = new URLSearchParams({
    grant_type: "client_credentials",
    scope: scopeKey,
  });
  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  const res = await fetch(`${oauthBase}/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basicAuth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
    cache: "no-store",
  });
  const text = await res.text();
  let json: unknown;
  try { json = JSON.parse(text); } catch { json = text; }
  if (!res.ok) {
    throw new QfApiError(`QF token request failed (${res.status})`, res.status, json);
  }
  const obj = json as { access_token?: string; expires_in?: number };
  if (!obj.access_token) throw new QfApiError("QF token response missing access_token", res.status, json);
  const expiresIn = typeof obj.expires_in === "number" ? obj.expires_in : 3600;
  tokenCache = { token: obj.access_token, expiresAt: now + expiresIn * 1000, scopeKey };
  return obj.access_token;
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export function shouldRetry(status: number): boolean {
  return status === 429 || status >= 500;
}

export async function qfFetch<T>(
  pathOrUrl: string,
  opts: { method?: string; scopes?: string[]; headers?: Record<string, string>; retries?: number; timeoutMs?: number } = {},
): Promise<{ data: T; status: number; headers: Headers }> {
  const { apiBase, clientId } = getQfConfig();
  if (!clientId) throw new Error("QF_CLIENT_ID is not configured");
  const url = pathOrUrl.startsWith("http") ? pathOrUrl : `${apiBase}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
  const scopes = opts.scopes ?? DEFAULT_SCOPES;
  const retries = opts.retries ?? 4;
  const timeoutMs = opts.timeoutMs ?? 30_000;

  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new Error(`QF request timeout after ${timeoutMs}ms`)), timeoutMs);
    try {
      const token = await getAccessToken(scopes);
      const res = await fetch(url, {
        method: opts.method ?? "GET",
        headers: {
          "x-auth-token": token,
          "x-client-id": clientId,
          Accept: "application/json",
          ...(opts.headers ?? {}),
        },
        cache: "no-store",
        signal: controller.signal,
      });

      if (res.status === 304) {
        return { data: null as T, status: 304, headers: res.headers };
      }

      const text = await res.text();
      let body: unknown = text;
      try { body = text ? JSON.parse(text) : null; } catch { /* keep text */ }

      if (res.ok) {
        return { data: body as T, status: res.status, headers: res.headers };
      }

      if (shouldRetry(res.status) && attempt < retries) {
        const retryAfter = Number(res.headers.get("retry-after"));
        const backoff = Number.isFinite(retryAfter) && retryAfter > 0
          ? Math.min(retryAfter * 1000, 30_000)
          : Math.min(750 * 2 ** attempt + Math.random() * 400, 12_000);
        lastErr = new QfApiError(`QF API error ${res.status} for ${url}`, res.status, body);
        await sleep(backoff);
        continue;
      }
      throw new QfApiError(`QF API error ${res.status} for ${url}`, res.status, body);
    } catch (err) {
      const isAbort = err instanceof Error && (err.name === "AbortError" || /timeout/i.test(err.message));
      const isNetwork = err instanceof TypeError || isAbort;
      if (isNetwork && attempt < retries) {
        const backoff = Math.min(750 * 2 ** attempt + Math.random() * 400, 12_000);
        lastErr = err;
        await sleep(backoff);
        continue;
      }
      if (err instanceof QfApiError) throw err;
      throw err instanceof Error ? err : new Error(String(err));
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("QF request failed");
}
