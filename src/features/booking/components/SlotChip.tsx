import { memo } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface SlotChipProps {
  time: string;
  selected?: boolean;
  onPress?: () => void;
}

/** Pill time-slot chip for the availability grid. */
export const SlotChip = memo(function SlotChip({
  time,
  selected = false,
  onPress,
}: SlotChipProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[styles.chip, selected ? styles.selected : styles.idle]}
    >
      <AppText variant="body" color={selected ? Colors.white : Colors.heading}>
        {time}
      </AppText>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  chip: {
    flex: 1,
    height: 52,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
  },
  idle: {
    backgroundColor: Colors.inputBg,
  },
  selected: {
    backgroundColor: Colors.primary,
  },
});
