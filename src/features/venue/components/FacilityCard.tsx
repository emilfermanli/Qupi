import { memo, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface FacilityCardProps {
  label: string;
  icon: ReactNode;
}

/** Bento tile describing a single venue facility. */
export const FacilityCard = memo(function FacilityCard({ label, icon }: FacilityCardProps) {
  return (
    <View style={styles.card}>
      {icon}
      <AppText variant="body" color={Colors.heading}>
        {label}
      </AppText>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: Radius.card,
    backgroundColor: Colors.surfaceLilac,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
});
