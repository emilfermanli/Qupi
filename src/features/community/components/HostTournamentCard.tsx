import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface HostTournamentCardProps {
  onPress?: () => void;
}

/** Dashed-feel CTA card inviting the user to host their own tournament. */
export const HostTournamentCard = memo(function HostTournamentCard({
  onPress,
}: HostTournamentCardProps) {
  return (
    <Pressable style={styles.card} onPress={onPress} accessibilityRole="button">
      <View style={styles.icon}>
        <Ionicons name="add" size={24} color={Colors.primary} />
      </View>
      <AppText variant="h2">Host Tournament</AppText>
      <AppText variant="body" style={styles.copy}>
        Don&apos;t see what you want? Create your own event and invite others.
      </AppText>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.card,
    backgroundColor: Colors.surfaceVioletSoft,
    padding: Spacing.xl,
    gap: Spacing.md,
    alignItems: 'flex-start',
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: Radius.pill,
    backgroundColor: '#FFB59C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    marginTop: -Spacing.xs,
  },
});
