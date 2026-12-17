import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface Stat {
  value: string;
  label: string;
}

export interface StatsRowProps {
  stats: Stat[];
}

/** Rounded card of profile stats separated by hairline dividers. */
export const StatsRow = memo(function StatsRow({ stats }: StatsRowProps) {
  return (
    <View style={styles.card}>
      {stats.map((s, i) => (
        <View key={s.label} style={[styles.cell, i > 0 && styles.divider]}>
          <AppText variant="money">{s.value}</AppText>
          <AppText variant="badge" color={Colors.textBody} style={styles.label}>
            {s.label}
          </AppText>
        </View>
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: Radius.card,
    backgroundColor: Colors.surfaceLilac,
    paddingVertical: Spacing.xl,
  },
  cell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  divider: {
    borderLeftWidth: 1,
    borderLeftColor: Colors.inputBorder,
  },
  label: {
    fontWeight: '400',
  },
});
