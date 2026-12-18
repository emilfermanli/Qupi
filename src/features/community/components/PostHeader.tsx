import { memo, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface PostBadge {
  label: string;
  background: string;
  color: string;
}

export interface PostHeaderProps {
  /** Leading avatar or venue icon. */
  leading: ReactNode;
  name: string;
  time: string;
  badge?: PostBadge;
}

/** Post author row: avatar/icon, name, timestamp and a category badge. */
export const PostHeader = memo(function PostHeader({
  leading,
  name,
  time,
  badge,
}: PostHeaderProps) {
  return (
    <View style={styles.row}>
      <View style={styles.left}>
        {leading}
        <View style={styles.nameWrap}>
          <AppText variant="body" color={Colors.heading} numberOfLines={1}>
            {name}
          </AppText>
          <AppText variant="caption">{time}</AppText>
        </View>
      </View>

      {badge ? (
        <View style={[styles.badge, { backgroundColor: badge.background }]}>
          <AppText variant="body" color={badge.color}>
            {badge.label}
          </AppText>
        </View>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  nameWrap: {
    flexShrink: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  badge: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
});
