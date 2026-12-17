import { Ionicons } from '@expo/vector-icons';
import { ImageSource } from 'expo-image';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Avatar } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface ReviewCardProps {
  name: string;
  rating: number;
  quote: string;
  avatar?: ImageSource | string;
}

/** Single review with reviewer, star rating and an italic quote. */
export const ReviewCard = memo(function ReviewCard({
  name,
  rating,
  quote,
  avatar,
}: ReviewCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Avatar size={40} source={avatar} />
        <View style={styles.meta}>
          <AppText variant="body" color={Colors.heading}>
            {name}
          </AppText>
          <View style={styles.stars}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Ionicons
                key={i}
                name={i < rating ? 'star' : 'star-outline'}
                size={11}
                color={Colors.green}
              />
            ))}
          </View>
        </View>
      </View>

      <AppText variant="body" style={styles.quote}>
        {quote}
      </AppText>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.hairline,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  meta: {
    gap: 2,
  },
  stars: {
    flexDirection: 'row',
    gap: 2,
  },
  quote: {
    fontStyle: 'italic',
  },
});
