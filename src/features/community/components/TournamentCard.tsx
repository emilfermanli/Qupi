import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Avatar, Button } from '@/components/ui';
import { Colors, Spacing } from '@/theme';

import { PostCard } from './PostCard';
import { PostHeader } from './PostHeader';
import { ReactionBar } from './ReactionBar';

export interface TournamentCardProps {
  author: string;
  time: string;
  title: string;
  body: string;
  date: string;
  onJoin?: () => void;
}

/** Feed card promoting a tournament. */
export const TournamentCard = memo(function TournamentCard({
  author,
  time,
  title,
  body,
  date,
  onJoin,
}: TournamentCardProps) {
  return (
    <PostCard>
      <PostHeader
        leading={<Avatar size={40} />}
        name={author}
        time={time}
        badge={{ label: 'Tournament', background: 'rgba(164,60,18,0.1)', color: Colors.primary }}
      />

      <Image source={undefined} style={styles.media} contentFit="cover" />

      <View style={styles.text}>
        <AppText variant="h2">{title}</AppText>
        <AppText variant="body" numberOfLines={2}>
          {body}
        </AppText>
      </View>

      <View style={styles.meta}>
        <Ionicons name="calendar-outline" size={13} color={Colors.textBody} />
        <AppText variant="caption">{date}</AppText>
      </View>

      <View style={styles.footer}>
        <ReactionBar
          reactions={[
            { icon: 'heart-outline', count: '112' },
            { icon: 'chatbubble-outline', count: '45' },
            { icon: 'share-social-outline' },
          ]}
        />
        <Button label="Join Now" size="sm" fullWidth={false} onPress={onJoin} />
      </View>
    </PostCard>
  );
});

const styles = StyleSheet.create({
  media: {
    height: 168,
    borderRadius: 6,
    backgroundColor: Colors.surfaceViolet,
  },
  text: {
    gap: Spacing.sm,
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
