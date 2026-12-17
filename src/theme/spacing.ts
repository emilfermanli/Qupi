/**
 * Spacing & radius scales.
 * Values map to the pixel rhythm used across the QUPI Figma frames.
 */
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export const Radius = {
  md: 16,
  card: 32,
  pill: 9999,
} as const;

export type SpacingToken = keyof typeof Spacing;
