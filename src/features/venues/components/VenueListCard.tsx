import { Ionicons } from '@expo/vector-icons';
import { Image, type ImageSource } from 'expo-image';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Badge, Chip } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface VenueListCardProps {
  name: string;
  meta: string;
  price: string;
  unit?: string;
  rating: string;
  sports?: string[];
  verified?: boolean;
  image?: ImageSource | string;
  onPress?: () => void;
}

/** Full-width venue row used on the search-results / saved-venues screens. */
export const VenueListCard = memo(function VenueListCard({
  name,
  meta,
  price,
  unit = '/hr',
  rating,
  sports,
  verified,
  image,
  onPress,
}: VenueListCardProps) {
  return (
    <Pressable onPress={onPress} style={styles.card}>
      <View style={styles.imageWrap}>
        <Image source={image} style={StyleSheet.absoluteFill} contentFit="cover" />
        <Badge label={`${rating} ★`} background="rgba(255,255,255,0.9)" style={styles.rating} />
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <AppText variant="label" color={Colors.heading} style={styles.title}>
            {name}
          </AppText>
          {verified ? (
            <Ionicons name="checkmark-circle" size={16} color={Colors.green} />
          ) : null}
        </View>
        <AppText variant="caption">{meta}</AppText>

        {sports && sports.length > 0 ? (
          <View style={styles.sportsRow}>
            {sports.slice(0, 3).map((sport) => (
              <Chip key={sport} label={sport} />
            ))}
          </View>
        ) : null}

        <View style={styles.priceRow}>
          <View style={styles.price}>
            <AppText variant="price">{price}</AppText>
            <AppText variant="priceUnit">{unit}</AppText>
          </View>
          <Ionicons name="chevron-forward" size={18} color={Colors.textPlaceholder} />
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: Radius.card,
    backgroundColor: Colors.venueSurface,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  imageWrap: {
    width: 110,
    backgroundColor: Colors.surfaceViolet,
  },
  rating: {
    position: 'absolute',
    top: Spacing.sm,
    left: Spacing.sm,
  },
  body: {
    flex: 1,
    padding: Spacing.base,
    gap: Spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  title: {
    flexShrink: 1,
  },
  sportsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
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
});
