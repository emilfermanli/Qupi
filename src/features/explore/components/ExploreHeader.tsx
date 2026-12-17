import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ScreenHeader } from '@/components/ui';
import { Colors, Spacing } from '@/theme';

export interface ExploreHeaderProps {
  onBookings?: () => void;
  onNotifications?: () => void;
  onMessages?: () => void;
}

/** Explore app bar — the shared ScreenHeader with bookings + notification + inbox actions. */
export const ExploreHeader = memo(function ExploreHeader({
  onBookings,
  onNotifications,
  onMessages,
}: ExploreHeaderProps) {
  return (
    <ScreenHeader
      wordmark
      right={
        <View style={styles.actions}>
          <Pressable
            onPress={onBookings}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="My bookings"
            style={styles.iconButton}
          >
            <Ionicons name="calendar-outline" size={22} color={Colors.primary} />
          </Pressable>
          <Pressable
            onPress={onNotifications}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            style={styles.iconButton}
          >
            <Ionicons name="notifications-outline" size={22} color={Colors.primary} />
          </Pressable>
          <Pressable
            onPress={onMessages}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Messages"
            style={styles.iconButton}
          >
            <Ionicons name="chatbubble-ellipses-outline" size={22} color={Colors.primary} />
          </Pressable>
        </View>
      }
    />
  );
});

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  iconButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
