import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface PriceLine {
  label: string;
  amount: string;
}

export interface PriceBreakdownProps {
  lines: PriceLine[];
  totalLabel?: string;
  total: string;
}

/** Dark price-breakdown card with itemized lines and a highlighted total. */
export const PriceBreakdown = memo(function PriceBreakdown({
  lines,
  totalLabel = 'Total Amount',
  total,
}: PriceBreakdownProps) {
  return (
    <View style={styles.card}>
      {lines.map((line) => (
        <View key={line.label} style={styles.row}>
          <AppText variant="overline" color={Colors.priceCardText}>
            {line.label}
          </AppText>
          <AppText variant="overline" color={Colors.priceCardText}>
            {line.amount}
          </AppText>
        </View>
      ))}

      <View style={styles.totalRow}>
        <AppText variant="label" color={Colors.priceCardText}>
          {totalLabel}
        </AppText>
        <AppText variant="h1" color={Colors.priceHighlight}>
          {total}
        </AppText>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.card,
    backgroundColor: Colors.priceCardBg,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: Colors.priceCardLine,
    paddingTop: Spacing.md,
    marginTop: Spacing.xs,
  },
});
