import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Colors } from '@/theme';

export interface SuccessBadgeProps {
  size?: number;
}

/** Glowing green circle with a check — the success hero mark. */
export const SuccessBadge = memo(function SuccessBadge({ size = 128 }: SuccessBadgeProps) {
  return (
    <View style={styles.wrap}>
      <View style={[styles.glow, { width: size, height: size, borderRadius: size / 2 }]} />
      <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2 }]}>
        <Ionicons name="checkmark-sharp" size={size * 0.4} color={Colors.white} />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    backgroundColor: Colors.green,
    opacity: 0.4,
    transform: [{ scale: 1.15 }],
  },
  circle: {
    backgroundColor: Colors.badgeGreen,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.badgeGreen,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 8,
  },
});
