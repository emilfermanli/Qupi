import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText, ScreenHeader, SegmentedTabs } from '@/components/ui';
import type { AppNotification, NotificationAction } from '@/lib/api';
import { Colors, Radius, Spacing } from '@/theme';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
];

const TYPE_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  booking: 'calendar-outline',
  payment: 'card-outline',
  player_request: 'people-outline',
  tournament: 'trophy-outline',
  community: 'chatbubbles-outline',
  promotion: 'pricetag-outline',
};

function timeAgo(iso: string): string {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  if (mins < 60) return `${Math.max(mins, 1)}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}

export interface NotificationsScreenProps {
  notifications?: AppNotification[];
  onBack?: () => void;
  onFilterUnread?: (unread: boolean) => void;
  onAction?: (id: string, action: NotificationAction) => void;
  onDelete?: (id: string) => void;
}

export function NotificationsScreen({
  notifications = [],
  onBack,
  onFilterUnread,
  onAction,
  onDelete,
}: NotificationsScreenProps) {
  const [tab, setTab] = useState('all');

  return (
    <LinearGradient colors={[Colors.screenTop, Colors.screen]} style={styles.flex}>
      <ScreenHeader title="Notifications" onBack={onBack} />

      <View style={styles.tabs}>
        <SegmentedTabs
          tabs={TABS}
          activeKey={tab}
          onChange={(key) => {
            setTab(key);
            onFilterUnread?.(key === 'unread');
          }}
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {notifications.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="notifications-off-outline" size={40} color={Colors.divider} />
            <AppText variant="body" style={styles.emptyText}>
              You&apos;re all caught up.
            </AppText>
          </View>
        ) : (
          notifications.map((n) => (
            <Pressable
              key={n.id}
              onPress={() => onAction?.(n.id, n.read ? 'UNREAD' : 'READ')}
              accessibilityRole="button"
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <View style={[styles.iconWrap, !n.read && styles.iconWrapUnread]}>
                <Ionicons
                  name={TYPE_ICONS[n.type ?? ''] ?? 'notifications-outline'}
                  size={20}
                  color={Colors.primary}
                />
              </View>
              <View style={styles.rowText}>
                <View style={styles.rowTop}>
                  <AppText
                    variant={n.read ? 'body' : 'bodyStrong'}
                    numberOfLines={1}
                    style={styles.title}
                  >
                    {n.title}
                  </AppText>
                  <AppText variant="caption">{timeAgo(n.createdAt)}</AppText>
                </View>
                {n.body ? (
                  <AppText variant="caption" numberOfLines={2}>
                    {n.body}
                  </AppText>
                ) : null}
              </View>
              <View style={styles.actions}>
                {!n.read && <View style={styles.unreadDot} />}
                <Pressable
                  onPress={() => onDelete?.(n.id)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Delete notification"
                >
                  <Ionicons name="close" size={18} color={Colors.textPlaceholder} />
                </Pressable>
              </View>
            </Pressable>
          ))
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tabs: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  scroll: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.base,
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.hairline,
    padding: Spacing.base,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceViolet,
  },
  iconWrapUnread: {
    backgroundColor: Colors.surfaceVioletSoft,
  },
  rowText: { flex: 1, gap: 2 },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  title: { flex: 1 },
  actions: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  empty: {
    alignItems: 'center',
    gap: Spacing.base,
    paddingVertical: Spacing.xxxl,
  },
  emptyText: { textAlign: 'center' },
  pressed: { opacity: 0.7 },
});
