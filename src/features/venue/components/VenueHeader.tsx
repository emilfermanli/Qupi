import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ScreenHeader } from '@/components/ui';
import { Colors, Spacing } from '@/theme';

export interface VenueHeaderProps {
  onBack?: () => void;
  onShare?: () => void;
  onFavorite?: () => void;
  favorite?: boolean;
}

/** Venue detail app bar — standard ScreenHeader with share + favorite actions. */
export const VenueHeader = memo(function VenueHeader({
  onBack,
  onShare,
  onFavorite,
  favorite = false,
}: VenueHeaderProps) {
  return (
    <ScreenHeader
      wordmark
      onBack={onBack}
      right={
        <View style={styles.actions}>
          <Pressable
            onPress={onShare}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Share"
            style={styles.icon}
          >
            <Ionicons name="share-social-outline" size={22} color={Colors.primary} />
          </Pressable>
          <Pressable
            onPress={onFavorite}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Save"
            style={styles.icon}
          >
            <Ionicons name={favorite ? 'heart' : 'heart-outline'} size={22} color={Colors.primary} />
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
