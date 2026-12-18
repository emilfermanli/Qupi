import { getTokens, saveTokens, clearTokens } from '../auth/tokenStorage';
import { logApiError } from './logger';
import { mockFetch } from './mockServer';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? '';

/** No real backend configured yet -> serve the in-memory mock instead. */
const MOCK_MODE = BASE_URL === '' || BASE_URL.includes('example.com');

/** True when requests are served by the in-memory mock (no real storage/presigned URLs). */
export const isMockMode = MOCK_MODE;

export class ApiError extends Error {
  status: number;
  code?: string;
  details?: unknown;

  constructor(status: number, message: string, code?: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  /** Skip the Authorization header (auth endpoints). */
  anonymous?: boolean;
  /** Extra query params appended to the URL; null/undefined values are dropped. */
  params?: Record<string, string | number | boolean | null | undefined>;
  signal?: AbortSignal;
  /**
   * Send an `Idempotency-Key` header. The backend REQUIRES it on booking,
   * cancellation and tournament-registration writes (400 without it).
   */
  idempotent?: boolean;
};

/** RFC 4122 v4-shaped key; uniqueness (not secrecy) is all the server needs. */
function newIdempotencyKey(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

/** Device timezone for slot/calendar rendering on the server (e.g. "Asia/Baku"). */
const TIMEZONE = (() => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;
  } catch {
    return undefined;
  }
})();

/** Called when a refresh attempt fails — lets the auth layer force a sign-out. */
let onSessionExpired: (() => void) | null = null;
export function setOnSessionExpired(handler: (() => void) | null) {
  onSessionExpired = handler;
}

/**
 * The backend wraps every successful payload as `{ data, meta }`.
 * Return the inner `data` so callers work with the real object.
 */
function unwrapEnvelope(json: any): any {
  if (json && typeof json === 'object' && 'data' in json && 'meta' in json) {
    return json.data;
  }
  return json;
}

function buildUrl(path: string, params?: RequestOptions['params']) {
  const url = new URL(path.startsWith('http') ? path : `${BASE_URL}${path}`);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== null && value !== undefined && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

async function parseError(res: Response): Promise<ApiError> {
  let message = res.statusText || 'Request failed';
  let code: string | undefined;
  let details: unknown;
  try {
    const data = await res.json();
    details = data;
    // Backend nests errors as { error: { code, message } }; also support flat shapes.
    const err = data.error;
    message =
      (err && typeof err === 'object' ? err.message : typeof err === 'string' ? err : undefined) ??
      data.message ??
      message;
    code = (err && typeof err === 'object' ? err.code : undefined) ?? data.code;
  } catch {
    // non-JSON error body — keep defaults
  }
  return new ApiError(res.status, message, code, details);
}

/** Single in-flight refresh so parallel 401s don't stampede the refresh endpoint. */
let refreshPromise: Promise<boolean> | null = null;

async function refreshTokens(): Promise<boolean> {
  refreshPromise ??= (async () => {
    try {
      const tokens = await getTokens();
      if (!tokens?.refreshToken) return false;
      const res = await fetch(buildUrl('/auth/tokens/refresh'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: tokens.refreshToken }),
      });
      if (!res.ok) return false;
      const data = unwrapEnvelope(await res.json());
      const t = data.tokens ?? data;
      const accessToken = t.accessToken ?? t.token;
      if (!accessToken) return false;
      await saveTokens({
        accessToken,
        refreshToken: t.refreshToken ?? tokens.refreshToken,
      });
      return true;
    } catch {
      return false;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, anonymous = false, params, signal, idempotent } = options;

  const startedAt = Date.now();

  if (MOCK_MODE) {
    const stringParams: Record<string, string> = {};
    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value !== null && value !== undefined && value !== '') {
          stringParams[key] = String(value);
        }
      }
    }
    try {
      return await mockFetch<T>(method, path, stringParams, body);
    } catch (e: any) {
      const error = new ApiError(e.status ?? 500, e.message ?? 'Mock error');
      logApiError({
        method,
        url: `[mock] ${path}`,
        status: error.status,
        message: error.message,
        durationMs: Date.now() - startedAt,
        requestBody: body,
      });
      throw error;
    }
  }

  // Built AFTER the mock branch — with an empty base URL `new URL()` throws.
  const url = buildUrl(path, params);
  // One key per logical request — the 401-refresh retry below must reuse it.
  const idempotencyKey = idempotent ? newIdempotencyKey() : undefined;

  const doRequest = async (): Promise<Response> => {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey;
    if (TIMEZONE) headers['X-Timezone'] = TIMEZONE;
    if (!anonymous) {
      const tokens = await getTokens();
      if (tokens?.accessToken) headers.Authorization = `Bearer ${tokens.accessToken}`;
    }
    return fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  };

  let res: Response;
  try {
    res = await doRequest();

    // One refresh + retry on expired access token.
    if (res.status === 401 && !anonymous) {
      const refreshed = await refreshTokens();
      if (refreshed) {
        res = await doRequest();
      } else {
        await clearTokens();
        onSessionExpired?.();
      }
    }
  } catch (e: any) {
    // fetch itself failed (no connectivity, DNS, CORS, aborted, timeout…).
    if (e?.name !== 'AbortError') {
      logApiError({
        method,
        url,
        status: 0,
        message: e?.message ?? 'Network request failed',
        durationMs: Date.now() - startedAt,
        requestBody: body,
      });
    }
    throw new ApiError(0, e?.message ?? 'Network request failed', 'NETWORK_ERROR');
  }

  if (!res.ok) {
    const error = await parseError(res);
    logApiError({
      method,
      url,
      status: error.status,
      message: error.message,
      code: error.code,
      durationMs: Date.now() - startedAt,
      requestBody: body,
      responseBody: error.details,
    });
    throw error;
  }

  if (res.status === 204) return undefined as T;
  return unwrapEnvelope(await res.json()) as T;
}

/** Diagnostic ping — GET /health (and /health/ready for dependency checks). */
export function checkHealth(ready = false): Promise<{ status?: string } & Record<string, unknown>> {
  return apiFetch(ready ? '/health/ready' : '/health', { anonymous: true });
}

export const api = {
  get: <T>(path: string, params?: RequestOptions['params']) =>
    apiFetch<T>(path, { params }),
  post: <T>(path: string, body?: unknown, opts?: Omit<RequestOptions, 'method' | 'body'>) =>
    apiFetch<T>(path, { ...opts, method: 'POST', body }),
  put: <T>(path: string, body?: unknown) => apiFetch<T>(path, { method: 'PUT', body }),
  patch: <T>(path: string, body?: unknown) => apiFetch<T>(path, { method: 'PATCH', body }),
  delete: <T>(path: string) => apiFetch<T>(path, { method: 'DELETE' }),
};
