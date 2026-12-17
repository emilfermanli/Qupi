import { Ionicons } from '@expo/vector-icons';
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
  location: string;
  onViewDetails?: () => void;
}

/** Feed card announcing venue news. */
export const VenueNewsCard = memo(function VenueNewsCard({
  venue,
  time,
  title,
  body,
  location,
  onViewDetails,
}: VenueNewsCardProps) {
  return (
    <PostCard>
      <PostHeader
        leading={<Avatar size={40} />}
        name={venue}
        time={time}
        badge={{ label: 'Venue News', background: 'rgba(0,110,10,0.1)', color: Colors.green }}
      />

      <Image source={undefined} style={styles.media} contentFit="cover" />

      <View style={styles.text}>
        <AppText variant="h2">{title}</AppText>
        <AppText variant="body" numberOfLines={2}>
          {body}
        </AppText>
      </View>

      <View style={styles.meta}>
        <Ionicons name="location-outline" size={13} color={Colors.textBody} />
        <AppText variant="caption">{location}</AppText>
      </View>

      <View style={styles.footer}>
        <ReactionBar
          reactions={[
            { icon: 'heart-outline', count: '24' },
            { icon: 'chatbubble-outline', count: '8' },
            { icon: 'share-social-outline' },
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
