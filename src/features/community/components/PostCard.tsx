import { memo, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/theme';

export interface PostCardProps {
  children: ReactNode;
}

/** White feed card wrapper with the shared radius, border and padding. */
export const PostCard = memo(function PostCard({ children }: PostCardProps) {
  return <View style={styles.card}>{children}</View>;
});

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: 'rgba(222,192,182,0.1)',
    padding: Spacing.xl,
    gap: Spacing.base,
  },
});
