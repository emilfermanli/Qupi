import { memo, ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Radius, Spacing } from '@/theme';

export interface WideCategoryCardProps {
  title: string;
  subtitle: string;
  icon: ReactNode;
  iconBackground: string;
  background: string;
  borderColor: string;
  titleColor: string;
  subtitleColor: string;
  onPress?: () => void;
}

/** Wide, tinted category banner (e.g. Swimming). */
export const WideCategoryCard = memo(function WideCategoryCard({
  title,
  subtitle,
  icon,
  iconBackground,
  background,
  borderColor,
  titleColor,
  subtitleColor,
  onPress,
}: WideCategoryCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, { backgroundColor: background, borderColor }]}
      accessibilityRole="button"
    >
      <View style={[styles.puck, { backgroundColor: iconBackground }]}>{icon}</View>
      <View style={styles.text}>
        <AppText variant="h2" color={titleColor}>
          {title}
        </AppText>
        <AppText variant="label" color={subtitleColor}>
          {subtitle}
        </AppText>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xl,
    borderRadius: Radius.card,
    borderWidth: 1,
    padding: Spacing.xl,
  },
  puck: {
    width: 56,
    height: 56,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
  },
});
