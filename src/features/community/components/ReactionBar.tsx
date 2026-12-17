import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Spacing } from '@/theme';

type IoniconName = keyof typeof Ionicons.glyphMap;

export interface Reaction {
  icon: IoniconName;
  count?: string;
  onPress?: () => void;
}

export interface ReactionBarProps {
  reactions: Reaction[];
}

/** Row of like / comment / share reactions with optional counts. */
export const ReactionBar = memo(function ReactionBar({ reactions }: ReactionBarProps) {
  return (
    <View style={styles.row}>
      {reactions.map((r, i) => (
        <Pressable key={i} onPress={r.onPress} hitSlop={6} style={styles.item}>
          <Ionicons name={r.icon} size={19} color={Colors.textBody} />
          {r.count && <AppText variant="caption">{r.count}</AppText>}
        </Pressable>
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.base,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
});
