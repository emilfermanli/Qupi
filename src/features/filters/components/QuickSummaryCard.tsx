import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface QuickSummaryCardProps {
  message: string;
  hint: string;
}

/** Coral results-preview card at the bottom of the filter sheet. */
export const QuickSummaryCard = memo(function QuickSummaryCard({
  message,
  hint,
}: QuickSummaryCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.icon}>
        <Ionicons name="sparkles" size={26} color={Colors.white} />
      </View>
      <View style={styles.text}>
        <AppText variant="body" color={Colors.white}>
          {message}
        </AppText>
        <AppText variant="overline" color="rgba(108,32,0,0.8)">
          {hint}
        </AppText>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xl,
    borderRadius: 48,
    backgroundColor: Colors.primary,
    padding: Spacing.xl,
  },
  icon: {
    width: 64,
    height: 64,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    gap: Spacing.xs,
  },
});
