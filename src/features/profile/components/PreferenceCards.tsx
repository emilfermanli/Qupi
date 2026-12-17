import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Chip } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface FavoriteSportsCardProps {
  sports: string[];
  onPress?: () => void;
}

/** Bento card listing the user's favorite sports as chips. */
export const FavoriteSportsCard = memo(function FavoriteSportsCard({
  sports,
  onPress,
}: FavoriteSportsCardProps) {
  return (
    <Pressable style={styles.card} onPress={onPress} accessibilityRole="button">
      <View style={styles.head}>
        <Ionicons name="heart" size={18} color={Colors.teal} />
        <AppText variant="body" color={Colors.heading}>
          Favorite Sports
        </AppText>
        <View style={styles.spacer} />
        <Ionicons name="chevron-forward" size={16} color={Colors.divider} />
      </View>
      <View style={styles.chips}>
        {sports.map((s) => (
          <Chip key={s} label={s} background={Colors.violetTint} color={Colors.textBody} />
        ))}
      </View>
    </Pressable>
  );
});

export interface SkillLevelCardProps {
  level: string;
  onPress?: () => void;
}

/** Bento card showing the user's skill level with a selector. */
export const SkillLevelCard = memo(function SkillLevelCard({
  level,
  onPress,
}: SkillLevelCardProps) {
  return (
    <Pressable style={styles.card} onPress={onPress} accessibilityRole="button">
      <View style={styles.head}>
        <Ionicons name="ribbon" size={16} color={Colors.primary} />
        <AppText variant="body" color={Colors.heading}>
          Skill Level
        </AppText>
      </View>
      <View style={styles.selector}>
        <AppText variant="body" color={Colors.primary}>
          {level}
        </AppText>
        <Ionicons name="swap-horizontal" size={16} color={Colors.coral} />
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.surfaceVioletSoft,
    padding: Spacing.xl,
    gap: Spacing.base,
  },
  spacer: {
    flex: 1,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 6,
    backgroundColor: 'rgba(164,60,18,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(164,60,18,0.1)',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
  },
});
