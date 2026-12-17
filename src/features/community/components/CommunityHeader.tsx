import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ScreenHeader } from '@/components/ui';
import { Colors, Spacing } from '@/theme';

export interface CommunityHeaderProps {
  onBookings?: () => void;
  onNotifications?: () => void;
  onMessages?: () => void;
}

/** Community app bar — the shared ScreenHeader with bookings / alerts / inbox. */
export const CommunityHeader = memo(function CommunityHeader({
  onBookings,
  onNotifications,
  onMessages,
}: CommunityHeaderProps) {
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
            style={styles.icon}
          >
            <Ionicons name="calendar-outline" size={22} color={Colors.primary} />
          </Pressable>
          <Pressable
            onPress={onNotifications}
            hitSlop={8}
            accessibilityLabel="Notifications"
            style={styles.icon}
          >
            <Ionicons name="notifications-outline" size={22} color={Colors.primary} />
          </Pressable>
          <Pressable onPress={onMessages} hitSlop={8} accessibilityLabel="Messages" style={styles.icon}>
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
  icon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
