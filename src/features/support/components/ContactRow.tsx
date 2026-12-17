import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

type IoniconName = keyof typeof Ionicons.glyphMap;

export interface ContactRowProps {
  title: string;
  subtitle: string;
  icon: IoniconName;
  iconColor: string;
  iconBackground: string;
  divided?: boolean;
  onPress?: () => void;
}

/** Alternate-contact row: circular icon + title/subtitle + chevron. */
export const ContactRow = memo(function ContactRow({
  title,
  subtitle,
  icon,
  iconColor,
  iconBackground,
  divided = false,
  onPress,
}: ContactRowProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, divided && styles.divided, pressed && styles.pressed]}
    >
      <View style={[styles.circle, { backgroundColor: iconBackground }]}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <View style={styles.text}>
        <AppText variant="label" color={Colors.heading}>
          {title}
        </AppText>
        <AppText variant="caption" color={Colors.iconMuted}>
          {subtitle}
        </AppText>
      </View>
      <Ionicons name="chevron-forward" size={14} color={Colors.iconMuted} />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.base,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.xl,
  },
  divided: {
    borderTopWidth: 1,
    borderTopColor: Colors.hairline,
  },
  circle: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    gap: 2,
  },
  pressed: {
    opacity: 0.6,
  },
});
