import { Ionicons } from '@expo/vector-icons';
import { memo, ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/theme';

import { AppText } from './AppText';

export interface SelectFieldProps {
  label: string;
  value: string;
  /** Optional leading node inside the field. */
  leading?: ReactNode;
  placeholder?: boolean;
  onPress?: () => void;
}

/** Labeled pill that opens a picker; displays the current value + chevron. */
export const SelectField = memo(function SelectField({
  label,
  value,
  leading,
  placeholder = false,
  onPress,
}: SelectFieldProps) {
  return (
    <View style={styles.field}>
      <AppText variant="body" color={Colors.textBody} style={styles.label}>
        {label}
      </AppText>
      <Pressable onPress={onPress} style={styles.control} accessibilityRole="button">
        {leading}
        <AppText
          variant="body"
          color={placeholder ? Colors.textPlaceholder : Colors.heading}
          style={styles.value}
        >
          {value}
        </AppText>
        <Ionicons name="chevron-down" size={16} color={Colors.textBody} />
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  field: {
    gap: Spacing.sm,
  },
  label: {
    paddingHorizontal: Spacing.xs,
  },
  control: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    height: 50,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.pill,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  value: {
    flex: 1,
  },
});
