import { Ionicons } from '@expo/vector-icons';
import { Image, ImageSource } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface TrendingVenueCardProps {
  title: string;
  location: string;
  rating: string;
  tag?: string;
  image?: ImageSource | string;
  onPress?: () => void;
}

const WHITE = 'rgba(255,255,255,0.9)';

/** Large trending venue card with image, tag, title and meta row. */
export const TrendingVenueCard = memo(function TrendingVenueCard({
  title,
  location,
  rating,
  tag,
  image,
  onPress,
}: TrendingVenueCardProps) {
  return (
    <Pressable onPress={onPress} style={styles.card} accessibilityRole="button">
      <Image source={image} style={StyleSheet.absoluteFill} contentFit="cover" />
      <LinearGradient
        colors={['rgba(35,16,67,0.1)', 'rgba(35,16,67,0.85)']}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.content}>
        {tag && (
          <View style={styles.tag}>
            <AppText variant="overline" color={Colors.white}>
              {tag}
            </AppText>
          </View>
        )}
        <AppText variant="priceLg" color={Colors.white} style={styles.title}>
          {title}
        </AppText>
        <View style={styles.metaRow}>
          <View style={styles.meta}>
            <Ionicons name="location-outline" size={13} color={WHITE} />
            <AppText variant="overline" color={WHITE}>
              {location}
            </AppText>
          </View>
          <View style={styles.meta}>
            <Ionicons name="star" size={13} color={WHITE} />
            <AppText variant="overline" color={WHITE}>
              {rating}
            </AppText>
          </View>
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    height: 256,
    borderRadius: Radius.card,
    overflow: 'hidden',
    backgroundColor: Colors.surfaceViolet,
    justifyContent: 'flex-end',
  },
  content: {
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
  tag: {
    alignSelf: 'flex-start',
    borderRadius: Radius.pill,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  title: {
    color: Colors.white,
  },
  metaRow: {
    flexDirection: 'row',
    gap: Spacing.xl,
    marginTop: Spacing.xs,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
});
