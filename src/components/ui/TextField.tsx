import { forwardRef, ReactNode, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Colors, Radius, Spacing, Typography } from '@/theme';

import { AppText } from './AppText';

export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  /** Node rendered on the right of the label row, e.g. a "Forgot?" link. */
  labelTrailing?: ReactNode;
  /** Renders a show/hide eye toggle and manages secure entry internally. */
  secure?: boolean;
  /** Static node pinned to the right inside the field (e.g. a card icon). */
  rightIcon?: ReactNode;
  /** Field background. Defaults to the filled lilac surface. */
  background?: string;
}

/**
 * Labeled pill input matching the Figma form fields.
 * When `secure` is set it renders a self-managed password visibility toggle.
 */
export const TextField = forwardRef<TextInput, TextFieldProps>(function TextField(
  { label, labelTrailing, secure = false, rightIcon, background, ...inputProps },
  ref,
) {
  const [hidden, setHidden] = useState(true);
  const isSecure = secure && hidden;

  return (
    <View style={styles.field}>
      <View style={styles.labelRow}>
        <AppText variant="label">{label}</AppText>
        {labelTrailing}
      </View>

      <View style={[styles.inputWrap, background ? { backgroundColor: background } : null]}>
        <TextInput
          ref={ref}
          style={styles.input}
          placeholderTextColor={Colors.textPlaceholder}
          secureTextEntry={isSecure}
          autoCapitalize="none"
          autoCorrect={false}
          {...inputProps}
        />

        {secure ? (
          <Pressable
            hitSlop={8}
            onPress={() => setHidden((v) => !v)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
          >
            <Ionicons
              name={hidden ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color={Colors.textBody}
            />
          </Pressable>
        ) : (
          rightIcon
        )}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  field: {
    gap: Spacing.xs,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.sm,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    height: 56,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.pill,
    backgroundColor: Colors.inputBg,
    borderWidth: 1,
    borderColor: Colors.inputBorder,
  },
  input: {
    flex: 1,
    ...Typography.input,
    // RN vertically centers single-line inputs; strip default padding.
    paddingVertical: 0,
  },
});
