/**
 * Web build of the token store. expo-secure-store has no web implementation,
 * so the session lives in localStorage (memory fallback when storage is blocked).
 * Native builds keep using `tokenStorage.ts` (Keychain / Keystore).
 */
const ACCESS_KEY = 'qupi.accessToken';
const REFRESH_KEY = 'qupi.refreshToken';

export type StoredTokens = {
  accessToken: string;
  refreshToken?: string;
};

const memory = new Map<string, string>();

function read(key: string): string | null {
  try {
    return globalThis.localStorage?.getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

function write(key: string, value: string | null) {
  if (value === null) memory.delete(key);
  else memory.set(key, value);
  try {
    if (value === null) globalThis.localStorage?.removeItem(key);
    else globalThis.localStorage?.setItem(key, value);
  } catch {
    // storage blocked (private mode) — memory copy still serves this tab
  }
}

export async function getTokens(): Promise<StoredTokens | null> {
  const accessToken = read(ACCESS_KEY);
  if (!accessToken) return null;
  return { accessToken, refreshToken: read(REFRESH_KEY) ?? undefined };
}

export async function saveTokens(tokens: StoredTokens): Promise<void> {
  write(ACCESS_KEY, tokens.accessToken);
  if (tokens.refreshToken) write(REFRESH_KEY, tokens.refreshToken);
}

export async function clearTokens(): Promise<void> {
  write(ACCESS_KEY, null);
  write(REFRESH_KEY, null);
}
