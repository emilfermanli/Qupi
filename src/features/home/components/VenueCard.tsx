import { Image, ImageSource } from 'expo-image';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Badge } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface VenueCardProps {
  name: string;
  meta: string;
  price: string;
  unit?: string;
  rating: string;
  image?: ImageSource | string;
  onPress?: () => void;
  onBook?: () => void;
}

export const VENUE_CARD_WIDTH = 256;

/** Venue tile used in the horizontal "Nearby venues" carousel. */
export const VenueCard = memo(function VenueCard({
  name,
  meta,
  price,
  unit = '/hr',
  rating,
  image,
  onPress,
  onBook,
}: VenueCardProps) {
  return (
    <Pressable onPress={onPress} style={styles.card}>
      <View style={styles.imageWrap}>
        <Image source={image} style={StyleSheet.absoluteFill} contentFit="cover" />
        <Badge label={`${rating} ★`} background="rgba(255,255,255,0.9)" style={styles.rating} />
      </View>

      <View style={styles.body}>
        <AppText variant="label" color={Colors.heading}>
          {name}
        </AppText>
        <AppText variant="caption">{meta}</AppText>

        <View style={styles.priceRow}>
          <View style={styles.price}>
            <AppText variant="price">{price}</AppText>
            <AppText variant="priceUnit">{unit}</AppText>
          </View>

          <Pressable onPress={onBook} style={styles.bookBtn} accessibilityRole="button">
            <AppText variant="buttonSm" color={Colors.white}>
              Book
            </AppText>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    width: VENUE_CARD_WIDTH,
    borderRadius: Radius.card,
    backgroundColor: Colors.venueSurface,
    overflow: 'hidden',
  },
  imageWrap: {
    height: 128,
    backgroundColor: Colors.surfaceViolet,
  },
  rating: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
  },
  body: {
    padding: Spacing.base,
    gap: Spacing.xs,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
  price: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  bookBtn: {
    backgroundColor: Colors.ink,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
  },
});
