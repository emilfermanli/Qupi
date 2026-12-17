import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Spacing } from '@/theme';

export interface GreetingBlockProps {
  name: string;
  location: string;
}

/** "Hi, Jalal" greeting with a location line. */
export const GreetingBlock = memo(function GreetingBlock({
  name,
  location,
}: GreetingBlockProps) {
  return (
    <View style={styles.wrap}>
      <AppText variant="h2">Hi, {name}</AppText>
      <View style={styles.locationRow}>
        <Ionicons name="location-outline" size={14} color={Colors.textBody} />
        <AppText variant="label">{location}</AppText>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: {
    gap: Spacing.xs,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
});
