/**
 * QUPI color tokens — extracted 1:1 from the Figma design.
 * Kept as a flat, semantic palette so components never hardcode hex values.
 *
 * Theming: `Colors` is a MUTABLE object. `applyColorScheme` swaps every token
 * in place, so values read at render time follow the active scheme. Static
 * `StyleSheet.create` calls bake values at module evaluation — screens load
 * lazily via expo-router, so the scheme must be applied before first render
 * (see `loadAndApplyTheme` in theme/scheme.ts) and a JS reload is needed when
 * the user switches themes at runtime.
 */
export const LightColors = {
  // Brand
  primary: '#FF7F50', // coral — promoted to THE brand color app-wide (user pick; earlier terracotta #CE6B3D / #C25E33 / Figma #A43C12)
  primaryContrast: '#FFFFFF',

  // Text
  heading: '#231043', // deep indigo — display headings / social button text
  textBody: '#57423B', // warm brown — body copy, labels
  textPlaceholder: '#6B7280', // input placeholders

  // Surfaces
  screen: '#FEF7FF', // app background (top of the gradient)
  screenTop: '#FFFFFF', // gradient start
  card: '#FFFFFF', // bento card surface
  inputBg: '#F9F0FF', // filled input background

  // Lines & borders
  inputBorder: 'rgba(139, 113, 105, 0.10)', // #8B71691A
  socialBorder: 'rgba(139, 113, 105, 0.20)', // #8B716933
  divider: '#DEC0B6',

  // Accents (footer avatar rings)
  ringCoral: '#FF7F50',
  ringMint: '#5EF6E6',
  ringGreen: '#19BE22',

  // Home surfaces & accents
  coral: '#FF7F50', // active category / notification chips / promo
  coralInk: '#6C2000', // dark-orange glyph on coral
  surfaceViolet: '#F0E3FF', // category tiles, "last call" promo
  surfaceVioletSoft: '#F5EAFF', // search field
  venueSurface: '#FEF7FF', // venue / group card body
  mint: '#5EF6E6',
  mintInk: '#006F66', // glyph on mint
  ink: '#231043', // dark indigo — book button / headings
  teal: '#006A62', // player group accent 1
  green: '#006E0A', // player group accent 2
  badgeGreen: '#19BE22',
  badgeGreenInk: '#004504',

  // Venue details
  surfaceLilac: '#F9F0FF', // facility tiles
  hairline: 'rgba(139, 113, 105, 0.05)', // faint card borders
  overlayWhite: 'rgba(255, 255, 255, 0.7)', // sticky CTA scrim

  // Explore / category tiles
  cardBorder: 'rgba(35, 16, 67, 0.05)', // #2310430D
  violetTint: '#EBDCFF', // PlayStation / More categories
  peach: '#FFEDD5', // Basketball icon bg
  lime: '#ECFCCB', // Tennis icon bg
  brightGreen: '#75FF68', // "24 venues available" pill

  // Booking
  priceCardBg: '#382759', // dark price-breakdown surface
  priceCardText: '#F7EDFF', // light copy on dark card
  priceCardLine: 'rgba(247, 237, 255, 0.1)', // divider on dark card
  priceHighlight: '#61F9E9', // total amount accent

  // Payment
  iconMuted: '#8B7169', // muted glyphs / helper text
  black: '#000000', // Apple Pay button

  // Profile
  danger: '#BA1A1A', // logout / destructive
  dangerSurface: 'rgba(255,218,214,0.2)', // logout button bg

  white: '#FFFFFF',
} as const;

export type ColorToken = keyof typeof LightColors;
export type ColorScheme = 'light' | 'dark';

/**
 * Dark counterparts for every token. Colored accents (coral, mint, lime…)
 * stay saturated; inks that double as text on dark surfaces are brightened.
 */
export const DarkColors: Record<ColorToken, string> = {
  // Brand
  primary: '#FF7F50',
  primaryContrast: '#FFFFFF',

  // Text
  heading: '#F2EAFF',
  textBody: '#CDB9B1',
  textPlaceholder: '#8E93A0',

  // Surfaces
  screen: '#171021',
  screenTop: '#201729',
  card: '#251C31',
  inputBg: '#2C2140',

  // Lines & borders
  inputBorder: 'rgba(255, 255, 255, 0.08)',
  socialBorder: 'rgba(255, 255, 255, 0.18)',
  divider: '#54413A',

  // Accents (footer avatar rings)
  ringCoral: '#FF7F50',
  ringMint: '#5EF6E6',
  ringGreen: '#19BE22',

  // Home surfaces & accents
  coral: '#FF7F50',
  coralInk: '#6C2000',
  surfaceViolet: '#332647',
  surfaceVioletSoft: '#2C2140',
  venueSurface: '#251C31',
  mint: '#5EF6E6',
  mintInk: '#006F66',
  ink: '#3B2C63', // still a dark button surface, nudged up for contrast
  teal: '#2FBFB2', // brightened — used as accent text on dark cards
  green: '#3FBF4A',
  badgeGreen: '#19BE22',
  badgeGreenInk: '#004504',

  // Venue details
  surfaceLilac: '#2C2140',
  hairline: 'rgba(255, 255, 255, 0.06)',
  overlayWhite: 'rgba(23, 16, 33, 0.7)',

  // Explore / category tiles
  cardBorder: 'rgba(255, 255, 255, 0.06)',
  violetTint: '#3A2B57',
  peach: '#4A3524',
  lime: '#2E3B1F',
  brightGreen: '#75FF68',

  // Booking
  priceCardBg: '#382759',
  priceCardText: '#F7EDFF',
  priceCardLine: 'rgba(247, 237, 255, 0.1)',
  priceHighlight: '#61F9E9',

  // Payment
  iconMuted: '#A18B83',
  black: '#000000',

  // Profile
  danger: '#FFB4AB',
  dangerSurface: 'rgba(255, 180, 171, 0.12)',

  white: '#FFFFFF',
};

/** Active palette — mutated in place by `applyColorScheme`. */
export const Colors: Record<ColorToken, string> = { ...LightColors };

export function applyColorScheme(scheme: ColorScheme) {
  Object.assign(Colors, scheme === 'dark' ? DarkColors : LightColors);
}
