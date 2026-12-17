import { Image, ImageSource } from 'expo-image';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface EventInfo {
  label: string;
  value: string;
  highlight?: boolean;
}

export interface EventCardProps {
  tag: string;
  title: string;
  info: EventInfo[];
  totalLabel?: string;
  total: string;
  image?: ImageSource | string;
}

/** Ticket-style confirmation card: header, 2-column info grid and total. */
export const EventCard = memo(function EventCard({
  tag,
  title,
  info,
  totalLabel = 'Total Paid',
  total,
  image,
}: EventCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.decor} />

      <View style={styles.head}>
        <Image source={image} style={styles.thumb} contentFit="cover" />
        <View style={styles.headText}>
          <View style={styles.tag}>
            <AppText variant="overline" color={Colors.green}>
              {tag}
            </AppText>
          </View>
          <AppText variant="h2">{title}</AppText>
        </View>
      </View>

      <View style={styles.grid}>
        {info.map((item) => (
          <View key={item.label} style={styles.tile}>
            <AppText variant="overline">{item.label}</AppText>
            <AppText
              variant="label"
              color={item.highlight ? Colors.primary : Colors.heading}
            >
              {item.value}
            </AppText>
          </View>
        ))}
      </View>

      <View style={styles.totalRow}>
        <AppText variant="body">{totalLabel}</AppText>
        <AppText variant="h2">{total}</AppText>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.violetTint,
    padding: Spacing.xl,
    gap: Spacing.xl,
    overflow: 'hidden',
  },
  decor: {
    position: 'absolute',
    top: -63,
    right: -63,
    width: 128,
    height: 128,
    borderRadius: Radius.pill,
    backgroundColor: Colors.mint,
    opacity: 0.35,
  },
  head: {
    flexDirection: 'row',
    gap: Spacing.base,
  },
  thumb: {
    width: 80,
    height: 80,
    borderRadius: 6,
    backgroundColor: Colors.surfaceViolet,
  },
  headText: {
    flex: 1,
    gap: Spacing.sm,
  },
  tag: {
    alignSelf: 'flex-start',
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(25,190,34,0.10)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  tile: {
    width: '47%',
    flexGrow: 1,
    borderRadius: 6,
    backgroundColor: Colors.surfaceLilac,
    padding: Spacing.md,
    gap: Spacing.xs,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
    paddingTop: Spacing.base,
  },
});
