import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Radius, Spacing } from '@/theme';

type IoniconName = keyof typeof Ionicons.glyphMap;

export interface TabItem {
  key: string;
  label: string;
  icon: IoniconName;
  /** Render as a prominent center "+" action instead of a normal tab. */
  primary?: boolean;
}

export interface BottomTabBarProps {
  items: TabItem[];
  activeKey: string;
  onChange?: (key: string) => void;
}

/** Custom bottom navigation with a coral "pill" highlight on the active tab. */
export const BottomTabBar = memo(function BottomTabBar({
  items,
  activeKey,
  onChange,
}: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, Spacing.md) }]}>
      {items.map((item) => {
        if (item.primary) {
          return (
            <Pressable
              key={item.key}
              onPress={() => onChange?.(item.key)}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              style={styles.create}
            >
              <Ionicons name={item.icon} size={26} color={Colors.white} />
            </Pressable>
          );
        }

        const active = item.key === activeKey;
        // Filled glyph when active, outline twin when idle — same size, same
        // visual weight across all tabs. Icon-only; the label stays available
        // to screen readers via accessibilityLabel.
        const iconName = active ? item.icon : (`${item.icon}-outline` as IoniconName);
        return (
          <Pressable
            key={item.key}
            onPress={() => onChange?.(item.key)}
            accessibilityRole="tab"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: active }}
            style={styles.tab}
          >
            <View style={[styles.iconWrap, active && styles.iconWrapActive]}>
              <Ionicons
                name={iconName}
                size={22}
                color={active ? Colors.white : Colors.textBody}
              />
            </View>
          </Pressable>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.screen,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  iconWrap: {
    width: 56,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: Colors.primary,
  },
  create: {
    width: 52,
    height: 52,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -Spacing.lg,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
});

