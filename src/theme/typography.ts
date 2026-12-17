import { TextStyle } from 'react-native';

import { Colors } from './colors';
import { FontFamily } from './fonts';

/**
 * Named text styles pulled directly from the Figma type ramp.
 * Consumed by <AppText variant="..." />.
 *
 * Built by a factory because variant colors snapshot `Colors` values —
 * `refreshTypography` re-reads them after a scheme change (see theme/scheme.ts).
 */
const buildTypography = () => ({
  /** "Welcome Back" — display heading */
  h1: {
    fontFamily: FontFamily.heading,
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.64,
    color: Colors.heading,
  },
  /** "QUPI" wordmark */
  logo: {
    fontFamily: FontFamily.display,
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.64,
    color: Colors.primary,
  },
  /** Section titles / greeting — "Available today", "Hi, Jalal" */
  h2: {
    fontFamily: FontFamily.headingBold,
    fontSize: 24,
    lineHeight: 32,
    color: Colors.heading,
  },
  /** Grouped list-card titles — "My Activity", "Account" */
  h3: {
    fontFamily: FontFamily.headingRegular,
    fontSize: 18,
    lineHeight: 27,
    color: Colors.heading,
  },
  /** Price figure — "$25" */
  price: {
    fontFamily: FontFamily.headingBold,
    fontSize: 24,
    lineHeight: 32,
    color: Colors.primary,
  },
  /** Price unit — "/hr" */
  priceUnit: {
    fontFamily: FontFamily.headingRegular,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textBody,
  },
  /** Large price — sticky CTA "$30" */
  priceLg: {
    fontFamily: FontFamily.headingBold,
    fontSize: 32,
    lineHeight: 40,
    color: Colors.primary,
  },
  /** Money value at body size — time-slot "$25" */
  money: {
    fontFamily: FontFamily.headingRegular,
    fontSize: 16,
    lineHeight: 24,
    color: Colors.primary,
  },
  /** Long-form paragraph copy (roomier line height) */
  paragraph: {
    fontFamily: FontFamily.regular,
    fontSize: 16,
    lineHeight: 26,
    color: Colors.textBody,
  },
  /** Emphasized body — inline amounts / strong labels */
  bodyStrong: {
    fontFamily: FontFamily.semibold,
    fontSize: 16,
    lineHeight: 24,
    color: Colors.heading,
  },
  /** Hero subtitle / body copy */
  body: {
    fontFamily: FontFamily.regular,
    fontSize: 16,
    lineHeight: 24,
    color: Colors.textBody,
  },
  /** Larger intro copy under a hero heading */
  lead: {
    fontFamily: FontFamily.regular,
    fontSize: 18,
    lineHeight: 28,
    color: Colors.textBody,
  },
  /** Field labels & inline links (14 / semibold / tracked) */
  label: {
    fontFamily: FontFamily.semibold,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.7,
    color: Colors.textBody,
  },
  /** Input value / placeholder text */
  input: {
    fontFamily: FontFamily.regular,
    fontSize: 16,
    lineHeight: 20,
    color: Colors.heading,
  },
  /** Button caption */
  button: {
    fontFamily: FontFamily.semibold,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.7,
  },
  /** "OR CONTINUE WITH" overline / category labels */
  overline: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    lineHeight: 16,
    color: Colors.textBody,
  },
  /** Secondary meta text — "Basketball, Tennis • 1.2 km" */
  caption: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textBody,
  },
  /** Small pills — "TRENDING", "4.8 ★" */
  badge: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    lineHeight: 15,
    letterSpacing: 0.5,
  },
  /** Compact solid buttons — "Book", "Join" */
  buttonSm: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    lineHeight: 18,
  },
} as const satisfies Record<string, TextStyle>);

export const Typography = buildTypography();

/** Re-snapshot variant colors from the (mutated) `Colors` palette. */
export function refreshTypography() {
  Object.assign(Typography, buildTypography());
}

export type TypographyVariant = keyof typeof Typography;
