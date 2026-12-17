import { Ionicons } from '@expo/vector-icons';
import { memo, ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Colors, Spacing } from '@/theme';

import { AppText } from './AppText';

export interface ListRowProps {
  label: string;
  /** Leading glyph (usually an icon element). */
  icon?: ReactNode;
  /** Trailing node; defaults to a chevron. Pass `null` to hide. */
  trailing?: ReactNode;
  /** Draw a hairline separator above the row. */
  divided?: boolean;
  onPress?: () => void;
}

/** Tappable settings/menu row with a leading icon and trailing chevron. */
export const ListRow = memo(function ListRow({
  label,
  icon,
  trailing,
  divided = false,
  onPress,
}: ListRowProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, divided && styles.divided, pressed && styles.pressed]}
    >
      <View style={styles.left}>
        {icon}
        <AppText variant="body" color={Colors.heading}>
          {label}
        </AppText>
      </View>
      {trailing !== undefined ? (
        trailing
      ) : (
        <Ionicons name="chevron-forward" size={16} color={Colors.divider} />
      )}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.base,
  },
  divided: {
    borderTopWidth: 1,
    borderTopColor: Colors.surfaceVioletSoft,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  pressed: {
    opacity: 0.6,
  },
});
