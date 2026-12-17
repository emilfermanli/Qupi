import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

type IoniconName = keyof typeof Ionicons.glyphMap;

export interface SupportCardProps {
  title: string;
  subtitle: string;
  icon: IoniconName;
  iconColor: string;
  onPress?: () => void;
}

/** Square support category tile (icon + title + subtitle). */
export const SupportCard = memo(function SupportCard({
  title,
  subtitle,
  icon,
  iconColor,
  onPress,
}: SupportCardProps) {
  return (
    <Pressable onPress={onPress} style={styles.card} accessibilityRole="button">
      <Ionicons name={icon} size={24} color={iconColor} />
      <AppText variant="label" color={Colors.heading} style={styles.title}>
        {title}
      </AppText>
      <AppText variant="caption">{subtitle}</AppText>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 160,
    borderRadius: Radius.card,
    backgroundColor: Colors.surfaceLilac,
    borderWidth: 1,
    borderColor: Colors.hairline,
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
  title: {
    marginTop: 'auto',
  },
});
