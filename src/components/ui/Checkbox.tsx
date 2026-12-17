import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/theme';

import { AppText } from './AppText';

export interface CheckboxProps {
  checked: boolean;
  onChange?: (next: boolean) => void;
  label?: string;
}

/** Rounded checkbox with an optional trailing label. */
export const Checkbox = memo(function Checkbox({
  checked,
  onChange,
  label,
}: CheckboxProps) {
  return (
    <Pressable
      onPress={() => onChange?.(!checked)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      style={styles.row}
      hitSlop={6}
    >
      <View style={[styles.box, checked ? styles.checked : styles.unchecked]}>
        {checked && <Ionicons name="checkmark" size={13} color={Colors.white} />}
      </View>
      {label && <AppText variant="body">{label}</AppText>}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  box: {
    width: 20,
    height: 20,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unchecked: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  checked: {
    backgroundColor: Colors.primary,
  },
});
