import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Colors, Spacing } from '@/theme';

import { AppText } from './AppText';

export interface DividerProps {
  /** Optional centered caption. Renders a plain line when omitted. */
  label?: string;
}

/** Horizontal rule with an optional centered, uppercased caption. */
export const Divider = memo(function Divider({ label }: DividerProps) {
  if (!label) {
    return <View style={styles.line} />;
  }
  return (
    <View style={styles.row}>
      <View style={styles.line} />
      <AppText variant="overline" style={styles.label}>
        {label}
      </AppText>
      <View style={styles.line} />
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  line: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.divider,
  },
  label: {
    marginHorizontal: Spacing.base,
  },
});
