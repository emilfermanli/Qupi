import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/theme';

import { AppText } from './AppText';

export interface SegmentedTab {
  key: string;
  label: string;
}

export interface SegmentedTabsProps {
  tabs: SegmentedTab[];
  activeKey: string;
  onChange?: (key: string) => void;
}

/** Equal-width top tab switcher with a coral pill on the active segment. */
export const SegmentedTabs = memo(function SegmentedTabs({
  tabs,
  activeKey,
  onChange,
}: SegmentedTabsProps) {
  return (
    <View style={styles.track}>
      {tabs.map((t) => {
        const active = t.key === activeKey;
        return (
          <Pressable
            key={t.key}
            onPress={() => onChange?.(t.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[styles.segment, active && styles.segmentActive]}
          >
            <AppText variant="label" color={active ? Colors.white : Colors.textBody}>
              {t.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    gap: Spacing.xs,
    backgroundColor: Colors.surfaceLilac,
    borderRadius: Radius.pill,
    padding: Spacing.xs,
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.pill,
  },
  segmentActive: {
    backgroundColor: Colors.primary,
  },
});
