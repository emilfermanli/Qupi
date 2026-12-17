import { ImageSource } from 'expo-image';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Colors, Radius } from '@/theme';

import { AppText } from './AppText';
import { Avatar } from './Avatar';

export interface AvatarStackProps {
  avatars: (ImageSource | string | undefined)[];
  /** Extra count shown as a trailing "+N" bubble. */
  extra?: number;
  size?: number;
  /** Ring color drawn around each item (usually the page background). */
  borderColor?: string;
}

/** Overlapping avatar row with an optional "+N" overflow bubble. */
export const AvatarStack = memo(function AvatarStack({
  avatars,
  extra,
  size = 32,
  borderColor = Colors.screen,
}: AvatarStackProps) {
  const overlap = size * 0.3;

  return (
    <View style={styles.row}>
      {avatars.map((a, i) => (
        <View
          key={i}
          style={[
            styles.ring,
            {
              width: size,
              height: size,
              borderRadius: Radius.pill,
              borderColor,
              marginLeft: i === 0 ? 0 : -overlap,
              zIndex: i,
            },
          ]}
        >
          <Avatar size={size - 4} source={a} />
        </View>
      ))}

      {extra != null && extra > 0 && (
        <View
          style={[
            styles.ring,
            styles.extra,
            {
              width: size,
              height: size,
              borderRadius: Radius.pill,
              borderColor,
              marginLeft: -overlap,
              zIndex: avatars.length,
            },
          ]}
        >
          <AppText variant="badge" color={Colors.heading}>
            +{extra}
          </AppText>
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ring: {
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: Colors.surfaceViolet,
  },
  extra: {
    backgroundColor: Colors.mint,
  },
});
