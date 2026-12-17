import { Ionicons } from '@expo/vector-icons';
import { Image, ImageSource } from 'expo-image';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Colors, Radius } from '@/theme';

export interface MapPreviewProps {
  image?: ImageSource | string;
  onPress?: () => void;
  height?: number;
}

/** Static map thumbnail with a centered location marker. */
export const MapPreview = memo(function MapPreview({
  image,
  onPress,
  height = 192,
}: MapPreviewProps) {
  return (
    <Pressable onPress={onPress} style={[styles.card, { height }]} accessibilityRole="button" accessibilityLabel="Open map">
      <Image source={image} style={StyleSheet.absoluteFill} contentFit="cover" />
      <View style={styles.marker}>
        <Ionicons name="location" size={20} color={Colors.white} />
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.card,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.hairline,
    backgroundColor: Colors.surfaceViolet,
    alignItems: 'center',
    justifyContent: 'center',
  },
  marker: {
    width: 48,
    height: 48,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
