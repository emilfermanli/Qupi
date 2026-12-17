import { memo, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Toggle } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface FacilityToggleRowProps {
  label: string;
  icon: ReactNode;
  value: boolean;
  onChange?: (next: boolean) => void;
}

/** Facility row: icon puck + label + on/off toggle. */
export const FacilityToggleRow = memo(function FacilityToggleRow({
  label,
  icon,
  value,
  onChange,
}: FacilityToggleRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <View style={styles.puck}>{icon}</View>
        <AppText variant="body" color={Colors.heading}>
          {label}
        </AppText>
      </View>
      <Toggle value={value} onChange={onChange} />
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: Radius.card,
    backgroundColor: Colors.surfaceLilac,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  puck: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    backgroundColor: Colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
