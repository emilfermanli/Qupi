import { memo } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius } from '@/theme';

export interface DateCardProps {
  weekday: string;
  day: string;
  selected?: boolean;
  onPress?: () => void;
}

/** Single day cell in the horizontal date picker. */
export const DateCard = memo(function DateCard({
  weekday,
  day,
  selected = false,
  onPress,
}: DateCardProps) {
  const color = selected ? Colors.white : Colors.heading;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[styles.card, selected ? styles.selected : styles.idle]}
    >
      <AppText variant="overline" color={color}>
        {weekday}
      </AppText>
      <AppText variant="h2" color={color}>
        {day}
      </AppText>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    width: 64,
    height: 80,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  idle: {
    backgroundColor: Colors.inputBg,
  },
  selected: {
    backgroundColor: Colors.primary,
  },
});
