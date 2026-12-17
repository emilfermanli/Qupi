import { Image, ImageSource } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Badge } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface FeaturedBadge {
  label: string;
  background: string;
  color: string;
}

export interface FeaturedCardProps {
  title: string;
  subtitle: string;
  badges?: FeaturedBadge[];
  image?: ImageSource | string;
  onPress?: () => void;
}

/** Full-width hero card: image, dark gradient scrim, badges and title. */
export const FeaturedCard = memo(function FeaturedCard({
  title,
  subtitle,
  badges = [],
  image,
  onPress,
}: FeaturedCardProps) {
  return (
    <Pressable onPress={onPress} style={styles.card}>
      <Image source={image} style={StyleSheet.absoluteFill} contentFit="cover" />
      <LinearGradient
        colors={['rgba(35,16,67,0.15)', 'rgba(35,16,67,0.85)']}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.content}>
        {badges.length > 0 && (
          <View style={styles.badges}>
            {badges.map((b) => (
              <Badge
                key={b.label}
                label={b.label}
                background={b.background}
                color={b.color}
              />
            ))}
          </View>
        )}
        <AppText variant="h2" color={Colors.white}>
          {title}
        </AppText>
        <AppText variant="body" color="rgba(255,255,255,0.8)">
          {subtitle}
        </AppText>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    height: 192,
    borderRadius: Radius.card,
    overflow: 'hidden',
    backgroundColor: Colors.surfaceViolet,
    justifyContent: 'flex-end',
  },
  content: {
    padding: Spacing.base,
    gap: Spacing.xs,
  },
  badges: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
});
