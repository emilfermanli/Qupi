import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Avatar, Button } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

import { PostCard } from './PostCard';
import { PostHeader } from './PostHeader';
import { ReactionBar } from './ReactionBar';

export interface LookingForPlayersCardProps {
  author: string;
  time: string;
  need: string;
  detail: string;
  body: string;
  startsIn: string;
  onJoin?: () => void;
}

/** Feed card where a player is recruiting for an open game. */
export const LookingForPlayersCard = memo(function LookingForPlayersCard({
  author,
  time,
  need,
  detail,
  body,
  startsIn,
  onJoin,
}: LookingForPlayersCardProps) {
  return (
    <PostCard>
      <PostHeader
        leading={<Avatar size={40} />}
        name={author}
        time={time}
        badge={{ label: 'LFP', background: 'rgba(94,246,230,0.3)', color: Colors.mintInk }}
      />

      <View style={styles.inner}>
        <View style={styles.needRow}>
          <View style={styles.puck}>
            <Ionicons name="basketball" size={20} color={Colors.primary} />
          </View>
          <View style={styles.needText}>
            <AppText variant="body" color={Colors.heading}>
              {need}
            </AppText>
            <AppText variant="caption">{detail}</AppText>
          </View>
        </View>
        <AppText variant="body">{body}</AppText>
      </View>

      <View style={styles.meta}>
        <Ionicons name="time-outline" size={14} color={Colors.textBody} />
        <AppText variant="caption">{startsIn}</AppText>
      </View>

      <View style={styles.footer}>
        <ReactionBar
          reactions={[
            { icon: 'heart-outline', count: '5' },
            { icon: 'chatbubble-outline', count: '2' },
          ]}
        />
        <Button label="I'm In!" size="sm" fullWidth={false} onPress={onJoin} />
      </View>
    </PostCard>
  );
});

const styles = StyleSheet.create({
  inner: {
    borderRadius: 6,
    backgroundColor: Colors.surfaceVioletSoft,
    padding: Spacing.xl,
    gap: Spacing.base,
  },
  needRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.base,
  },
  puck: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255,127,80,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  needText: {
    flex: 1,
    gap: 2,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
});
