import { Image, ImageSource } from 'expo-image';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Colors, Radius } from '@/theme';

export interface AvatarProps {
  size?: number;
  /** Remote/local image. Falls back to a soft placeholder when omitted. */
  source?: ImageSource | string;
  /** Optional ring color drawn around the avatar. */
  ring?: string;
  /** Ring thickness. Defaults to 2. */
  ringWidth?: number;
}

/** Circular avatar with an optional colored ring and graceful placeholder. */
export const Avatar = memo(function Avatar({
  size = 40,
  source,
  ring,
  ringWidth = 2,
}: AvatarProps) {
  const inner = size - (ring ? ringWidth * 2 + 2 : 0);

  return (
    <View
      style={[
        styles.ring,
        {
          width: size,
          height: size,
          borderRadius: Radius.pill,
          borderWidth: ring ? ringWidth : 0,
          borderColor: ring ?? 'transparent',
        },
      ]}
    >
      <Image
        source={source}
        style={{ width: inner, height: inner, borderRadius: Radius.pill }}
        contentFit="cover"
        placeholder={undefined}
        transition={200}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  ring: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceViolet,
    overflow: 'hidden',
  },
});
