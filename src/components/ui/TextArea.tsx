import { forwardRef } from 'react';
import { StyleSheet, TextInput, TextInputProps, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@/theme';

import { AppText } from './AppText';

export interface TextAreaProps extends Omit<TextInputProps, 'style' | 'multiline'> {
  label: string;
  /** Minimum height of the text area. Defaults to 120. */
  minHeight?: number;
  background?: string;
}

/** Labeled multiline input with a rounded card shape. */
export const TextArea = forwardRef<TextInput, TextAreaProps>(function TextArea(
  { label, minHeight = 120, background = Colors.white, ...inputProps },
  ref,
) {
  return (
    <View style={styles.field}>
      <View style={styles.labelRow}>
        <AppText variant="label">{label}</AppText>
      </View>
      <TextInput
        ref={ref}
        multiline
        textAlignVertical="top"
        placeholderTextColor={Colors.textPlaceholder}
        style={[styles.input, { minHeight, backgroundColor: background }]}
        {...inputProps}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  field: {
    gap: Spacing.xs,
  },
  labelRow: {
    paddingHorizontal: Spacing.base,
  },
  input: {
    ...Typography.input,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.inputBorder,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.xl,
  },
});
