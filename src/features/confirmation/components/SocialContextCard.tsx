import { memo } from 'react';
import { ImageSource } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { AvatarStack } from '@/components/ui';
import { Colors, FontFamily, Radius, Spacing, Typography } from '@/theme';

export interface SocialContextCardProps {
  avatars: (ImageSource | string | undefined)[];
  extra: number;
  leadName: string;
  othersCount: number;
}

/** "Leo and N others are attending" social proof card. */
export const SocialContextCard = memo(function SocialContextCard({
  avatars,
  extra,
  leadName,
  othersCount,
}: SocialContextCardProps) {
  return (
    <View style={styles.card}>
      <AvatarStack avatars={avatars} extra={extra} size={32} />
      <Text style={styles.text}>
        <Text style={styles.bold}>{leadName}</Text>
        {` and ${othersCount} others from your community are attending!`}
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.base,
    borderRadius: Radius.card,
    backgroundColor: 'rgba(235,220,255,0.30)',
    padding: Spacing.xl,
  },
  text: {
    ...Typography.overline,
    flex: 1,
    color: Colors.heading,
  },
  bold: {
    fontFamily: FontFamily.bold,
  },
});
