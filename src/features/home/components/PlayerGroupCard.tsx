import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface PlayerGroupCardProps {
  title: string;
  meta: string;
  /** Accent color for the border, avatar and Join button. */
  accent: string;
  onJoin?: () => void;
  onPress?: () => void;
}

/** Full-width "Looking for players" group row with a Join CTA. */
export const PlayerGroupCard = memo(function PlayerGroupCard({
  title,
  meta,
  accent,
  onJoin,
  onPress,
}: PlayerGroupCardProps) {
  return (
    <Pressable onPress={onPress} style={[styles.card, { borderColor: accent }]}>
      <View style={styles.left}>
        <View style={[styles.avatar, { backgroundColor: accent }]}>
          <Ionicons name="people" size={20} color={Colors.white} />
        </View>
        <View style={styles.text}>
          <AppText variant="label" color={Colors.heading}>
            {title}
          </AppText>
          <AppText variant="caption">{meta}</AppText>
        </View>
      </View>

      <Pressable
        onPress={onJoin}
        style={[styles.joinBtn, { backgroundColor: accent }]}
        accessibilityRole="button"
      >
        <AppText variant="buttonSm" color={Colors.white}>
          Join
        </AppText>
      </Pressable>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: Radius.card,
    backgroundColor: Colors.venueSurface,
    borderWidth: 1,
    padding: Spacing.base,
    gap: Spacing.base,
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.base,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    gap: 2,
  },
  joinBtn: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
  },
});
