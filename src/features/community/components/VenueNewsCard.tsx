import { Image } from 'expo-image';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Avatar, Button } from '@/components/ui';
import { Colors, Spacing } from '@/theme';

import { PostCard } from './PostCard';
import { PostHeader } from './PostHeader';
import { ReactionBar } from './ReactionBar';

export interface VenueNewsCardProps {
  venue: string;
  time: string;
  title: string;
  body: string;
  /** Post category shown in the badge (e.g. "General", "Venue News"). */
  badgeLabel?: string;
  imageUrl?: string;
  likeCount?: number;
  commentCount?: number;
  onViewDetails?: () => void;
}

/** Feed card announcing venue news. */
export const VenueNewsCard = memo(function VenueNewsCard({
  venue,
  time,
  title,
  body,
  badgeLabel,
  imageUrl,
  likeCount = 0,
  commentCount = 0,
  onViewDetails,
}: VenueNewsCardProps) {
  return (
    <PostCard>
      <PostHeader
        leading={<Avatar size={40} />}
        name={venue}
        time={time}
        badge={
          badgeLabel
            ? { label: badgeLabel, background: 'rgba(0,110,10,0.1)', color: Colors.green }
            : undefined
        }
      />

      {imageUrl ? <Image source={imageUrl} style={styles.media} contentFit="cover" /> : null}

      <View style={styles.text}>
        {title ? <AppText variant="h2">{title}</AppText> : null}
        <AppText variant="body" numberOfLines={4}>
          {body}
        </AppText>
      </View>

      <View style={styles.footer}>
        <ReactionBar
          reactions={[
            { icon: 'heart-outline', count: String(likeCount) },
            { icon: 'chatbubble-outline', count: String(commentCount) },
          ]}
        />
        <Button label="View Details" variant="outline" size="sm" fullWidth={false} onPress={onViewDetails} />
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
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
});
