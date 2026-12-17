import { memo } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface DurationCardProps {
  minutes: number;
  selected?: boolean;
  onPress?: () => void;
}

/** Duration option card (60 / 90 / 120 minutes). */
export const DurationCard = memo(function DurationCard({
  minutes,
  selected = false,
  onPress,
}: DurationCardProps) {
  const color = selected ? Colors.white : Colors.heading;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[styles.card, selected ? styles.selected : styles.idle]}
    >
      <AppText variant="h2" color={color}>
        {minutes}
      </AppText>
      <AppText variant="overline" color={color}>
        Minutes
      </AppText>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: Radius.card,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl,
    gap: 4,
  },
  idle: {
    backgroundColor: Colors.inputBg,
  },
  selected: {
    backgroundColor: Colors.primary,
  },
});
