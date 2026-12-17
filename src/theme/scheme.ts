import { reloadAppAsync } from 'expo';
import * as SecureStore from 'expo-secure-store';

import { applyColorScheme, type ColorScheme } from './colors';
import { refreshTypography } from './typography';

const STORE_KEY = 'qupi.colorScheme';

/** Swap the palette and re-derive everything that snapshots color values. */
export function applyTheme(scheme: ColorScheme) {
  applyColorScheme(scheme);
  refreshTypography();
}

export async function getStoredScheme(): Promise<ColorScheme> {
  try {
    const value = await SecureStore.getItemAsync(STORE_KEY);
    return value === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export async function setStoredScheme(scheme: ColorScheme) {
  try {
    await SecureStore.setItemAsync(STORE_KEY, scheme);
  } catch {
    // Non-fatal: theme just won't persist across launches.
  }
}

/** Startup path — call before the first screen renders (see app/_layout.tsx). */
export async function loadAndApplyTheme(): Promise<ColorScheme> {
  const scheme = await getStoredScheme();
  applyTheme(scheme);
  return scheme;
}

/**
 * Persist the choice and reload the JS bundle so screens whose StyleSheets
 * already baked the old palette pick up the new one on re-evaluation.
 */
export async function switchTheme(scheme: ColorScheme) {
  await setStoredScheme(scheme);
  applyTheme(scheme);
  await reloadAppAsync('theme-change');
}
