import { memo } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors } from '@/theme';

export type SlotState = 'available' | 'selected' | 'booked';

export interface TimeSlotProps {
  time: string;
  /** Price label, or "Booked" text is derived from state. */
  price?: string;
  state?: SlotState;
  onPress?: () => void;
}

/** Bookable time-slot cell for the availability grid. */
export const TimeSlot = memo(function TimeSlot({
  time,
  price,
  state = 'available',
  onPress,
}: TimeSlotProps) {
  const booked = state === 'booked';
  const selected = state === 'selected';

  return (
    <Pressable
      onPress={booked ? undefined : onPress}
      disabled={booked}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled: booked }}
      style={[
        styles.slot,
        selected ? styles.selected : styles.idle,
      ]}
    >
      <AppText
        variant="body"
        color={selected ? Colors.coralInk : Colors.textBody}
        style={booked ? styles.struck : undefined}
      >
        {time}
      </AppText>
      {booked ? (
        <AppText variant="money" color={Colors.heading} style={styles.montRegular}>
          Booked
        </AppText>
      ) : (
        <AppText variant="money">{price}</AppText>
      )}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  slot: {
    flex: 1,
    borderRadius: 48,
    borderWidth: 1,
    paddingVertical: 16,
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 2,
  },
  idle: {
    backgroundColor: Colors.card,
    borderColor: Colors.inputBorder,
  },
  selected: {
    backgroundColor: 'rgba(255,127,80,0.10)',
    borderColor: Colors.primary,
  },
  struck: {
    textDecorationLine: 'line-through',
  },
  montRegular: {
    color: Colors.heading,
  },
});
