import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/theme';

import { AppText } from './AppText';

export interface StepperProps {
  value: number;
  onChange?: (next: number) => void;
  min?: number;
  max?: number;
  step?: number;
}

/** Numeric stepper with round decrement / increment controls. */
export const Stepper = memo(function Stepper({
  value,
  onChange,
  min = 0,
  max = Infinity,
  step = 1,
}: StepperProps) {
  const set = (next: number) => {
    const clamped = Math.min(max, Math.max(min, next));
    if (clamped !== value) onChange?.(clamped);
  };

  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => set(value - step)}
        disabled={value <= min}
        accessibilityRole="button"
        accessibilityLabel="Decrease"
        style={[styles.button, value <= min && styles.disabled]}
      >
        <Ionicons name="remove" size={18} color={Colors.heading} />
      </Pressable>

      <AppText variant="h2" style={styles.value}>
        {value}
      </AppText>

      <Pressable
        onPress={() => set(value + step)}
        disabled={value >= max}
        accessibilityRole="button"
        accessibilityLabel="Increase"
        style={[styles.button, value >= max && styles.disabled]}
      >
        <Ionicons name="add" size={18} color={Colors.heading} />
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.base,
  },
  button: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    backgroundColor: Colors.inputBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    minWidth: 24,
    textAlign: 'center',
  },
  disabled: {
    opacity: 0.4,
  },
});
