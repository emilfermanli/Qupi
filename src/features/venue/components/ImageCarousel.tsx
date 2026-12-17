import { Ionicons } from '@expo/vector-icons';
import { Image, ImageSource } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { memo, useState } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface ImageCarouselProps {
  images: (ImageSource | string | undefined)[];
  verified?: boolean;
  height?: number;
}

/** Full-bleed image pager with dot indicators and a "Verified" badge. */
export const ImageCarousel = memo(function ImageCarousel({
  images,
  verified = false,
  height = 292.5,
}: ImageCarouselProps) {
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  return (
    <View style={{ height }}>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {images.map((img, i) => (
          <View key={i} style={{ width, height }}>
            <Image source={img} style={StyleSheet.absoluteFill} contentFit="cover" />
            <LinearGradient
              colors={['rgba(35,16,67,0.25)', 'transparent', 'rgba(35,16,67,0.15)']}
              style={StyleSheet.absoluteFill}
            />
          </View>
        ))}
      </ScrollView>

      {verified && (
        <View style={styles.verified}>
          <Ionicons name="checkmark-circle" size={14} color={Colors.badgeGreenInk} />
          <AppText variant="label" color={Colors.badgeGreenInk}>
            Verified
          </AppText>
        </View>
      )}

      {images.length > 1 && (
        <View style={styles.dots}>
          {images.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, { backgroundColor: i === index ? Colors.primary : Colors.divider }]}
            />
          ))}
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  verified: {
    position: 'absolute',
    top: Spacing.base,
    right: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.badgeGreen,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  dots: {
    position: 'absolute',
    bottom: Spacing.base,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 6,
    backgroundColor: Colors.overlayWhite,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: Radius.pill,
  },
});
