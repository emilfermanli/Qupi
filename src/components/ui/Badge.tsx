import { memo } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { Colors, Radius } from '@/theme';

import { AppText } from './AppText';

export interface BadgeProps {
  label: string;
  /** Pill background. Defaults to white. */
  background?: string;
  /** Text color. Defaults to ink. */
  color?: string;
  style?: StyleProp<ViewStyle>;
}

/** Small rounded pill used for tags and ratings (TRENDING, "4.8 ★", …). */
export const Badge = memo(function Badge({
  label,
  background = Colors.white,
  color = Colors.ink,
  style,
}: BadgeProps) {
  return (
    <View style={[styles.pill, { backgroundColor: background }, style]}>
      <AppText variant="badge" color={color}>
        {label}
      </AppText>
    </View>
  );
});

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    borderRadius: Radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
});
