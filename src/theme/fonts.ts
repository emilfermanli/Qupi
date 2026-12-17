import {
  Montserrat_400Regular,
  Montserrat_700Bold,
  Montserrat_800ExtraBold,
  Montserrat_900Black,
} from '@expo-google-fonts/montserrat';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';

/**
 * Font family names as registered with expo-font.
 * Reference these instead of raw strings so a rename stays type-safe.
 */
export const FontFamily = {
  // Montserrat — display / headings
  display: 'Montserrat_900Black',
  heading: 'Montserrat_800ExtraBold',
  headingBold: 'Montserrat_700Bold',
  headingRegular: 'Montserrat_400Regular',
  // Plus Jakarta Sans — UI / body
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
} as const;

/** Map handed to `useFonts` at the app root. */
export const fontAssets = {
  Montserrat_900Black,
  Montserrat_800ExtraBold,
  Montserrat_700Bold,
  Montserrat_400Regular,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} as const;
