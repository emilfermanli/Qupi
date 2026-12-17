import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { Colors, Radius } from '@/theme';

type IoniconName = keyof typeof Ionicons.glyphMap;

export interface FabProps {
  icon?: IoniconName;
  size?: number;
  onPress?: () => void;
  accessibilityLabel?: string;
}

/** Circular floating action button. */
export const Fab = memo(function Fab({
  icon = 'add',
  size = 64,
  onPress,
  accessibilityLabel = 'Create',
}: FabProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.fab,
        { width: size, height: size },
        pressed && styles.pressed,
      ]}
    >
      <Ionicons name={icon} size={size * 0.4} color={Colors.white} />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  fab: {
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
  pressed: {
    transform: [{ scale: 0.96 }],
    opacity: 0.9,
  },
});
