import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

type IoniconName = keyof typeof Ionicons.glyphMap;

export interface PromoCardProps {
  title: string;
  body: string;
  icon: IoniconName;
  iconColor: string;
  iconBackground: string;
  /** `filled` = soft violet surface, `outlined` = coral-tinted border. */
  variant?: 'filled' | 'outlined';
  onPress?: () => void;
}

/** Compact promotional tile with a circular icon, title and description. */
export const PromoCard = memo(function PromoCard({
  title,
  body,
  icon,
  iconColor,
  iconBackground,
  variant = 'filled',
  onPress,
}: PromoCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, variant === 'outlined' ? styles.outlined : styles.filled]}
    >
      <View style={[styles.iconWrap, { backgroundColor: iconBackground }]}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <AppText variant="label" color={Colors.heading}>
        {title}
      </AppText>
      <AppText variant="body">{body}</AppText>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: Radius.card,
    padding: Spacing.base,
    gap: Spacing.md,
  },
  filled: {
    backgroundColor: Colors.surfaceViolet,
  },
  outlined: {
    backgroundColor: 'rgba(255,127,80,0.10)',
    borderWidth: 1,
    borderColor: Colors.coral,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
