import { memo, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface ListSectionProps {
  title: string;
  children: ReactNode;
}

/** Titled card grouping a set of ListRow items. */
export const ListSection = memo(function ListSection({ title, children }: ListSectionProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <AppText variant="h3">{title}</AppText>
      </View>
      {children}
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.surfaceVioletSoft,
    overflow: 'hidden',
  },
  header: {
    backgroundColor: Colors.surfaceLilac,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.base,
  },
});
