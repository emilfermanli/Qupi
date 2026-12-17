import * as SecureStore from 'expo-secure-store';

const ACCESS_KEY = 'qupi.accessToken';
const REFRESH_KEY = 'qupi.refreshToken';

export type StoredTokens = {
  accessToken: string;
  refreshToken?: string;
};

export async function getTokens(): Promise<StoredTokens | null> {
  const accessToken = await SecureStore.getItemAsync(ACCESS_KEY);
  if (!accessToken) return null;
  const refreshToken = (await SecureStore.getItemAsync(REFRESH_KEY)) ?? undefined;
  return { accessToken, refreshToken };
}

export async function saveTokens(tokens: StoredTokens): Promise<void> {
  await SecureStore.setItemAsync(ACCESS_KEY, tokens.accessToken);
  if (tokens.refreshToken) {
    await SecureStore.setItemAsync(REFRESH_KEY, tokens.refreshToken);
  }
}

export async function clearTokens(): Promise<void> {
  await SecureStore.deleteItemAsync(ACCESS_KEY);
  await SecureStore.deleteItemAsync(REFRESH_KEY);
}
