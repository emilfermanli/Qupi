import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

type MCIName = keyof typeof MaterialCommunityIcons.glyphMap;

export interface FeatureCategoryCardProps {
  label: string;
  availability: string;
  icon: MCIName;
  onPress?: () => void;
}

/** Full-width feature category card with a watermark glyph. */
export const FeatureCategoryCard = memo(function FeatureCategoryCard({
  label,
  availability,
  icon,
  onPress,
}: FeatureCategoryCardProps) {
  return (
    <Pressable onPress={onPress} style={styles.card} accessibilityRole="button">
      <MaterialCommunityIcons
        name={icon}
        size={100}
        color={Colors.heading}
        style={styles.watermark}
      />
      <View style={styles.puck}>
        <Ionicons name="football" size={20} color={Colors.white} />
      </View>
      <AppText variant="h2">{label}</AppText>
      <View style={styles.pill}>
        <AppText variant="overline" color={Colors.badgeGreenInk}>
          {availability}
        </AppText>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: Spacing.xl,
    gap: Spacing.md,
    overflow: 'hidden',
  },
  watermark: {
    position: 'absolute',
    right: -12,
    top: 40,
    opacity: 0.05,
  },
  puck: {
    width: 48,
    height: 48,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: {
    alignSelf: 'flex-start',
    borderRadius: Radius.pill,
    backgroundColor: Colors.brightGreen,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
});
