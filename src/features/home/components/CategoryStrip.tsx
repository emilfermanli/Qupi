import { MaterialCommunityIcons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

type MCIName = keyof typeof MaterialCommunityIcons.glyphMap;

export interface Category {
  key: string;
  label: string;
  icon: MCIName;
}

export interface CategoryStripProps {
  categories: Category[];
  activeKey?: string;
  onSelect?: (key: string) => void;
}

const TILE = 64;

/** Horizontally scrolling sport categories with an active (coral) state. */
export const CategoryStrip = memo(function CategoryStrip({
  categories,
  activeKey,
  onSelect,
}: CategoryStripProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}
    >
      {categories.map((cat) => {
        const active = cat.key === activeKey;
        return (
          <Pressable
            key={cat.key}
            onPress={() => onSelect?.(cat.key)}
            style={styles.item}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
          >
            <View style={[styles.tile, active ? styles.tileActive : styles.tileIdle]}>
              <MaterialCommunityIcons
                name={cat.icon}
                size={25}
                color={active ? Colors.white : Colors.primary}
              />
            </View>
            <AppText variant="overline" color={Colors.heading}>
              {cat.label}
            </AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.base,
  },
  item: {
    width: TILE,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  tile: {
    width: TILE,
    height: TILE,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileActive: {
    backgroundColor: Colors.primary,
  },
  tileIdle: {
    backgroundColor: Colors.surfaceViolet,
  },
});
