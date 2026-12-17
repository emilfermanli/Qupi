import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Button } from '@/components/ui';
import { Colors, Spacing } from '@/theme';

export interface StickyReserveBarProps {
  price: string;
  unit?: string;
  total: string;
  onReserve?: () => void;
}

/** Pinned bottom bar showing the running total and the reserve CTA. */
export const StickyReserveBar = memo(function StickyReserveBar({
  price,
  unit = '/hour',
  total,
  onReserve,
}: StickyReserveBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, Spacing.base) }]}>
      <View style={styles.priceBlock}>
        <View style={styles.priceRow}>
          <AppText variant="priceLg">{price}</AppText>
          <AppText variant="body">{unit}</AppText>
        </View>
        <AppText variant="badge" color={Colors.textBody}>
          {total}
        </AppText>
      </View>

      <Button label="Reserve now" fullWidth={false} onPress={onReserve} style={styles.cta} />
    </View>
  );
});

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.base,
    backgroundColor: Colors.overlayWhite,
    borderTopWidth: 1,
    borderTopColor: Colors.hairline,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.base,
  },
  priceBlock: {
    gap: 2,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.xs,
  },
  cta: {
    minWidth: 160,
  },
});
