import { useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Colors, Radius } from '@/theme';

import { AppText } from './AppText';

export interface OtpInputProps {
  length?: number;
  value: string;
  onChange: (code: string) => void;
  /** Fired when all cells are filled. */
  onComplete?: (code: string) => void;
}

/**
 * OTP code input rendered as separate cells backed by one hidden TextInput,
 * so paste and native SMS autofill work out of the box.
 */
export function OtpInput({ length = 6, value, onChange, onComplete }: OtpInputProps) {
  const inputRef = useRef<TextInput>(null);
  const [focused, setFocused] = useState(false);

  const handleChange = (raw: string) => {
    const code = raw.replace(/\D/g, '').slice(0, length);
    onChange(code);
    if (code.length === length) {
      onComplete?.(code);
      inputRef.current?.blur();
    }
  };

  const cells = Array.from({ length }, (_, i) => value[i] ?? '');
  const activeIndex = Math.min(value.length, length - 1);

  return (
    <Pressable onPress={() => inputRef.current?.focus()} style={styles.row}>
      {cells.map((char, i) => {
        const isActive = focused && i === activeIndex;
        return (
          <View
            key={i}
            style={[styles.cell, char !== '' && styles.cellFilled, isActive && styles.cellActive]}
          >
            <AppText variant="h2" color={Colors.heading}>
              {char}
            </AppText>
          </View>
        );
      })}
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={handleChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        maxLength={length}
        style={styles.hiddenInput}
        accessibilityLabel="Verification code"
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  cell: {
    width: 48,
    height: 56,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.inputBorder,
    backgroundColor: Colors.inputBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellFilled: {
    borderColor: Colors.primary,
    backgroundColor: Colors.card,
  },
  cellActive: {
    borderColor: Colors.primary,
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    width: 1,
    height: 1,
  },
});
