import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

import type { Sport } from '../sportsCatalog';

export interface SportSelectTileProps {
  sport: Sport;
  selected: boolean;
  onPress?: () => void;
}

/** Tappable sport tile with a colored puck and a selected check badge. */
export const SportSelectTile = memo(function SportSelectTile({
  sport,
  selected,
  onPress,
}: SportSelectTileProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[styles.tile, selected ? styles.selected : styles.idle]}
    >
      <View style={[styles.puck, { backgroundColor: sport.tint }]}>
        <MaterialCommunityIcons name={sport.icon} size={22} color={sport.ink} />
      </View>
      <AppText variant="label" color={Colors.heading} style={styles.label}>
        {sport.label}
      </AppText>

      <View style={[styles.check, selected ? styles.checkOn : styles.checkOff]}>
        {selected && <Ionicons name="checkmark" size={13} color={Colors.white} />}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    borderRadius: 24,
    backgroundColor: Colors.card,
    borderWidth: 1.5,
    padding: Spacing.base,
    gap: Spacing.sm,
  },
  idle: {
    borderColor: Colors.cardBorder,
  },
  selected: {
    borderColor: Colors.primary,
    backgroundColor: 'rgba(164,60,18,0.04)',
  },
  puck: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    marginTop: Spacing.xs,
  },
  check: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
    width: 22,
    height: 22,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: {
    backgroundColor: Colors.primary,
  },
  checkOff: {
    borderWidth: 1.5,
    borderColor: Colors.divider,
  },
});
