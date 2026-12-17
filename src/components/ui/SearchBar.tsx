import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@/theme';

export interface SearchBarProps {
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  onFilter?: () => void;
}

/** Search field with a leading glyph and a trailing coral filter button. */
export const SearchBar = memo(function SearchBar({
  placeholder = 'Find sports, venues, or groups...',
  value,
  onChangeText,
  onFilter,
}: SearchBarProps) {
  return (
    <View style={styles.row}>
      <View style={styles.field}>
        <Ionicons name="search" size={18} color={Colors.textBody} />
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={Colors.textPlaceholder}
          value={value}
          onChangeText={onChangeText}
          returnKeyType="search"
        />
      </View>

      <Pressable
        onPress={onFilter}
        accessibilityRole="button"
        accessibilityLabel="Filters"
        style={styles.filter}
      >
        <Ionicons name="options-outline" size={18} color={Colors.white} />
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  field: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    height: 56,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surfaceVioletSoft,
  },
  input: {
    flex: 1,
    ...Typography.input,
    paddingVertical: 0,
  },
  filter: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
  },
});
