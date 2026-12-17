import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface MoreCategoriesCardProps {
  onPress?: () => void;
}

/** Violet "Explore More" row leading to the full category list. */
export const MoreCategoriesCard = memo(function MoreCategoriesCard({
  onPress,
}: MoreCategoriesCardProps) {
  return (
    <Pressable onPress={onPress} style={styles.card} accessibilityRole="button">
      <View style={styles.left}>
        <Ionicons name="grid-outline" size={18} color={Colors.heading} />
        <AppText variant="label" color={Colors.heading}>
          Explore More
        </AppText>
      </View>
      <Ionicons name="chevron-forward" size={16} color={Colors.heading} />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: Radius.card,
    backgroundColor: Colors.violetTint,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.xl,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
});
