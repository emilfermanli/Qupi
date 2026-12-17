import { memo, ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';

import { Colors, Radius, Spacing } from '@/theme';

import { AppText } from './AppText';

export type ButtonVariant = 'primary' | 'outline';
export type ButtonSize = 'md' | 'sm';

export interface ButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  label: string;
  variant?: ButtonVariant;
  /** `md` = 56px CTA (default), `sm` = 40px inline pill. */
  size?: ButtonSize;
  /** Rendered before the label (logo / glyph). */
  icon?: ReactNode;
  loading?: boolean;
  /** Stretch to fill the parent's cross axis. Defaults to true. */
  fullWidth?: boolean;
  /** Extra container styles (e.g. `flex: 1` inside a row). */
  style?: StyleProp<ViewStyle>;
}

const LABEL_COLOR: Record<ButtonVariant, string> = {
  primary: Colors.primaryContrast,
  outline: Colors.heading,
};

/**
 * Pill button matching the Figma CTA + social login styles.
 * `primary` = solid terracotta, `outline` = bordered white.
 */
export const Button = memo(function Button({
  label,
  variant = 'primary',
  size = 'md',
  icon,
  loading = false,
  fullWidth = true,
  disabled,
  style,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        size === 'sm' && styles.sm,
        fullWidth && styles.fullWidth,
        pressed && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={LABEL_COLOR[variant]} />
      ) : (
        <View style={styles.content}>
          {icon}
          <AppText variant="button" color={LABEL_COLOR[variant]}>
            {label}
          </AppText>
        </View>
      )}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  base: {
    height: 56,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  sm: {
    height: 40,
    paddingHorizontal: Spacing.base,
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  primary: {
    backgroundColor: Colors.primary,
    // soft elevation to echo the Figma CTA shadow
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 6,
  },
  outline: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.socialBorder,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
  disabled: {
    opacity: 0.5,
  },
});
