import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface BookingSummaryCardProps {
  tag: string;
  title: string;
  date: string;
  location: string;
  total: string;
  depositLabel?: string;
  deposit: string;
}

/** Match / booking recap card shown above the payment methods. */
export const BookingSummaryCard = memo(function BookingSummaryCard({
  tag,
  title,
  date,
  location,
  total,
  depositLabel = 'Deposit Due Now',
  deposit,
}: BookingSummaryCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.accent} />

      <View style={styles.topRow}>
        <View style={styles.titleBlock}>
          <View style={styles.tag}>
            <AppText variant="overline" color={Colors.green}>
              {tag}
            </AppText>
          </View>
          <AppText variant="h2">{title}</AppText>
        </View>
        <View style={styles.puck}>
          <Ionicons name="basketball" size={20} color={Colors.primary} />
        </View>
      </View>

      <View style={styles.details}>
        <View style={styles.detailRow}>
          <Ionicons name="calendar-outline" size={18} color={Colors.iconMuted} />
          <AppText variant="body">{date}</AppText>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="location-outline" size={16} color={Colors.iconMuted} />
          <AppText variant="body">{location}</AppText>
        </View>
      </View>

      <View style={styles.totals}>
        <View style={styles.totalRow}>
          <AppText variant="body">Total Booking Amount</AppText>
          <AppText variant="bodyStrong">{total}</AppText>
        </View>
        <View style={styles.totalRow}>
          <AppText variant="bodyStrong" color={Colors.primary}>
            {depositLabel}
          </AppText>
          <AppText variant="h2" color={Colors.primary}>
            {deposit}
          </AppText>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
    padding: Spacing.xl,
    gap: Spacing.md,
    overflow: 'hidden',
  },
  accent: {
    position: 'absolute',
    top: -32,
    right: -32,
    width: 96,
    height: 96,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(164,60,18,0.05)',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.base,
  },
  titleBlock: {
    flex: 1,
    gap: Spacing.xs,
  },
  tag: {
    alignSelf: 'flex-start',
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(25,190,34,0.10)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  puck: {
    width: 48,
    height: 48,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surfaceViolet,
    alignItems: 'center',
    justifyContent: 'center',
  },
  details: {
    gap: Spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  totals: {
    gap: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(222,192,182,0.3)',
    paddingTop: Spacing.base,
    marginTop: Spacing.xs,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
