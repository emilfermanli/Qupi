import { memo, ReactNode } from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { Colors, Radius, Spacing } from '@/theme';

import { AppText } from './AppText';

export interface ChipProps {
  label: string;
  /** Pill background. Defaults to soft violet. */
  background?: string;
  /** Label color. Defaults to body brown. */
  color?: string;
  /** Optional leading glyph. */
  icon?: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

/** Medium rounded label used for sport tags, filters and inline chips. */
export const Chip = memo(function Chip({
  label,
  background = Colors.surfaceViolet,
  color = Colors.textBody,
  icon,
  onPress,
  style,
}: ChipProps) {
  const Container = onPress ? Pressable : View;
  return (
    <Container
      onPress={onPress}
      style={[styles.chip, { backgroundColor: background }, style]}
    >
      {icon}
      <AppText variant="body" color={color}>
        {label}
      </AppText>
    </Container>
  );
});

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    alignSelf: 'flex-start',
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
  },
});
