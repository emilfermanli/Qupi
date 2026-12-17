/**
 * Central API error logger.
 * Every failed request (HTTP 4xx/5xx or a network failure) is printed to the
 * Metro/dev console in a single readable group, and kept in a small in-memory
 * ring buffer so a debug screen can show recent failures if needed later.
 */

export interface ApiLogEntry {
  time: string;
  method: string;
  url: string;
  status: number; // 0 = network / no response
  message: string;
  code?: string;
  durationMs?: number;
  requestBody?: unknown;
  responseBody?: unknown;
}

const RING_SIZE = 50;
const buffer: ApiLogEntry[] = [];

/** Optional external sink (e.g. an in-app overlay) notified on every error. */
let sink: ((entry: ApiLogEntry) => void) | null = null;
export function setApiErrorSink(handler: ((entry: ApiLogEntry) => void) | null) {
  sink = handler;
}

/** Recent errors, newest first. */
export function getApiErrorLog(): ApiLogEntry[] {
  return [...buffer].reverse();
}

const SENSITIVE_KEYS = /^(password|newPassword|cvv|token|accessToken|refreshToken|authorization)$/i;

/** Deep-clone with sensitive values masked so secrets never hit the logs. */
function redact(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(redact);
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      out[key] = SENSITIVE_KEYS.test(key) ? '***' : redact(val);
    }
    return out;
  }
  return value;
}

export function logApiError(entry: Omit<ApiLogEntry, 'time'>) {
  const record: ApiLogEntry = {
    ...entry,
    time: new Date().toISOString(),
    requestBody: entry.requestBody === undefined ? undefined : redact(entry.requestBody),
    responseBody: redact(entry.responseBody),
  };

  buffer.push(record);
  if (buffer.length > RING_SIZE) buffer.shift();

  const label =
    record.status === 0 ? 'NETWORK' : `${record.status}`;
  const header = `🔴 API ${record.method} ${record.url} → ${label}`;

  // console.group keeps the details collapsible/grouped in the Metro terminal.
  /* eslint-disable no-console */
  console.group(header);
  console.log('message :', record.message);
  if (record.code) console.log('code    :', record.code);
  if (record.durationMs != null) console.log('time    :', `${record.durationMs}ms`);
  if (record.requestBody !== undefined) console.log('request :', record.requestBody);
  if (record.responseBody !== undefined && record.responseBody !== null) {
    console.log('response:', record.responseBody);
  }
  console.groupEnd();
  /* eslint-enable no-console */

  sink?.(record);
}
