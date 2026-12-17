import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText, Avatar, ScreenHeader } from '@/components/ui';
import type { Conversation } from '@/lib/api';
import { Colors, Radius, Spacing } from '@/theme';

const RING_COLORS = [Colors.coral, Colors.mint, Colors.violetTint, Colors.lime, Colors.peach];

function timeAgo(iso?: string): string {
  if (!iso) return '';
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  if (mins < 60) return `${Math.max(mins, 1)}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}

export interface InboxScreenProps {
  conversations?: Conversation[];
  onBack?: () => void;
  onOpenConversation?: (id: string) => void;
}

export function InboxScreen({ conversations = [], onBack, onOpenConversation }: InboxScreenProps) {
  return (
    <LinearGradient colors={[Colors.screenTop, Colors.screen]} style={styles.flex}>
      <ScreenHeader title="Inbox" onBack={onBack} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {conversations.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="chatbubbles-outline" size={40} color={Colors.divider} />
            <AppText variant="body" style={styles.emptyText}>
              No messages yet — join a game and say hi!
            </AppText>
          </View>
        ) : (
          conversations.map((c, i) => {
            const unread = (c.unreadCount ?? 0) > 0;
            return (
              <Pressable
                key={c.id}
                onPress={() => onOpenConversation?.(c.id)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.row, pressed && styles.pressed]}
              >
                <Avatar size={52} ring={RING_COLORS[i % RING_COLORS.length]} />
                <View style={styles.rowText}>
                  <View style={styles.rowTop}>
                    <AppText variant="bodyStrong" numberOfLines={1} style={styles.name}>
                      {c.title ?? c.participants?.[0]?.name ?? 'Conversation'}
                    </AppText>
                    <AppText variant="caption">{timeAgo(c.updatedAt)}</AppText>
                  </View>
                  <View style={styles.rowBottom}>
                    <AppText
                      variant="caption"
                      numberOfLines={1}
                      color={unread ? Colors.heading : undefined}
                      style={styles.preview}
                    >
                      {c.lastMessage?.mine ? 'You: ' : ''}
                      {c.lastMessage?.body ?? 'Say hello 👋'}
                    </AppText>
                    {unread && (
                      <View style={styles.unreadBadge}>
                        <AppText variant="caption" color={Colors.white}>
                          {c.unreadCount}
                        </AppText>
                      </View>
                    )}
                  </View>
                </View>
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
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
  rowText: { flex: 1, gap: 2 },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  name: { flex: 1 },
  rowBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  preview: { flex: 1 },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 6,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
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
