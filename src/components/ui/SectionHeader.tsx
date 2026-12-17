import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Colors } from '@/theme';

import { AppText } from './AppText';

export interface SectionHeaderProps {
  title: string;
  /** Optional trailing action, e.g. "See all". */
  actionLabel?: string;
  onActionPress?: () => void;
}

/** Row with a section title on the left and an optional link on the right. */
export const SectionHeader = memo(function SectionHeader({
  title,
  actionLabel,
  onActionPress,
}: SectionHeaderProps) {
  return (
    <View style={styles.row}>
      <AppText variant="h2">{title}</AppText>
      {actionLabel && (
        <Pressable onPress={onActionPress} hitSlop={8}>
          <AppText variant="label" color={Colors.primary}>
            {actionLabel}
          </AppText>
        </Pressable>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
