import { memo, ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface CategoryTileProps {
  label: string;
  count: string;
  icon: ReactNode;
  iconBackground: string;
  onPress?: () => void;
}

/** Square category card: colored icon puck, name and venue count. */
export const CategoryTile = memo(function CategoryTile({
  label,
  count,
  icon,
  iconBackground,
  onPress,
}: CategoryTileProps) {
  return (
    <Pressable onPress={onPress} style={styles.card} accessibilityRole="button">
      <View style={[styles.puck, { backgroundColor: iconBackground }]}>{icon}</View>
      <AppText variant="label" color={Colors.heading}>
        {label}
      </AppText>
      <AppText variant="overline">{count}</AppText>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.md,
  },
  puck: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
