import { memo, ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { Colors, Radius, Spacing } from '@/theme';

import { AppText } from './AppText';

export type FilterChipVariant = 'solid' | 'soft';

export interface FilterChipProps {
  label: string;
  selected?: boolean;
  /** `solid` = primary fill when active; `soft` = violet tint + primary border. */
  variant?: FilterChipVariant;
  icon?: ReactNode;
  onPress?: () => void;
}

/** Selectable pill used across filter groups. */
export const FilterChip = memo(function FilterChip({
  label,
  selected = false,
  variant = 'solid',
  icon,
  onPress,
}: FilterChipProps) {
  const textColor =
    variant === 'solid'
      ? selected
        ? Colors.white
        : Colors.textBody
      : selected
        ? Colors.primary
        : Colors.textBody;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[
        styles.chip,
        variant === 'solid'
          ? selected
            ? styles.solidOn
            : styles.solidOff
          : selected
            ? styles.softOn
            : styles.softOff,
      ]}
    >
      {icon}
      <AppText variant="label" color={textColor}>
        {label}
      </AppText>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 13,
  },
  solidOn: {
    backgroundColor: Colors.primary,
  },
  solidOff: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  softOn: {
    backgroundColor: Colors.violetTint,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  softOff: {
    backgroundColor: Colors.inputBg,
  },
});
