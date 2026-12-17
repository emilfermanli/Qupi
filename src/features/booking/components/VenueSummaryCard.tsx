import { Ionicons } from '@expo/vector-icons';
import { Image, ImageSource } from 'expo-image';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface VenueSummaryCardProps {
  name: string;
  location: string;
  tag?: string;
  image?: ImageSource | string;
}

/** Compact venue recap shown at the top of the booking flow. */
export const VenueSummaryCard = memo(function VenueSummaryCard({
  name,
  location,
  tag,
  image,
}: VenueSummaryCardProps) {
  return (
    <View style={styles.card}>
      <Image source={image} style={styles.image} contentFit="cover" />

      <View style={styles.info}>
        {tag && (
          <View style={styles.tag}>
            <View style={styles.dot} />
            <AppText variant="overline" color={Colors.green}>
              {tag}
            </AppText>
          </View>
        )}
        <AppText variant="h2">{name}</AppText>
        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={13} color={Colors.textBody} />
          <AppText variant="body" style={styles.location}>
            {location}
          </AppText>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: Spacing.xl,
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
    padding: Spacing.xl,
  },
  image: {
    width: 96,
    height: 96,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceViolet,
  },
  info: {
    flex: 1,
    gap: Spacing.xs,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    alignSelf: 'flex-start',
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(25,190,34,0.10)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: Radius.pill,
    backgroundColor: Colors.green,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  location: {
    flex: 1,
  },
});
