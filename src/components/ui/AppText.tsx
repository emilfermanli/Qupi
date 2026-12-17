import { memo } from 'react';
import { StyleProp, Text, TextProps, TextStyle } from 'react-native';

import { Typography, TypographyVariant } from '@/theme';

export interface AppTextProps extends TextProps {
  /** Named style from the design type ramp. Defaults to `body`. */
  variant?: TypographyVariant;
  /** Convenience override for color without spreading `style`. */
  color?: string;
  style?: StyleProp<TextStyle>;
}

/**
 * Typed text primitive. Every string in the app renders through this so
 * font family, size and tracking always match the Figma type ramp.
 */
export const AppText = memo(function AppText({
  variant = 'body',
  color,
  style,
  ...rest
}: AppTextProps) {
  return (
    <Text
      style={[Typography[variant], color ? { color } : null, style]}
      {...rest}
    />
  );
});
