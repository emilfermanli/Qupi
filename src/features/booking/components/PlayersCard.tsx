import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Stepper } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface PlayersCardProps {
  value: number;
  onChange?: (next: number) => void;
  min?: number;
  max?: number;
}

/** "Total Players" row with a numeric stepper. */
export const PlayersCard = memo(function PlayersCard({
  value,
  onChange,
  min = 1,
  max = 20,
}: PlayersCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.left}>
        <Ionicons name="people" size={22} color={Colors.primary} />
        <AppText variant="body" color={Colors.heading}>
          Total Players
        </AppText>
      </View>
      <Stepper value={value} onChange={onChange} min={min} max={max} />
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.base,
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: 'rgba(0,106,98,0.10)',
    padding: Spacing.xl,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
});
