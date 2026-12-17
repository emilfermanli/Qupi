import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, TextField } from '@/components/ui';
import { Spacing } from '@/theme';

import { AuthShell } from './components/AuthShell';

export interface ForgotPasswordScreenProps {
  onBack?: () => void;
  onSubmit?: (identifier: string) => void;
  loading?: boolean;
  error?: string | null;
}

export function ForgotPasswordScreen({
  onBack,
  onSubmit,
  loading,
  error,
}: ForgotPasswordScreenProps) {
  const [identifier, setIdentifier] = useState('');

  const handleSubmit = () => {
    const value = identifier.trim();
    if (value === '' || loading) return;
    onSubmit?.(value);
  };

  return (
    <AuthShell
      title="Forgot Password"
      subtitle="Enter your phone or email and we'll send you a reset code."
      onBack={onBack}
      error={error}
    >
      <View style={styles.form}>
        <TextField
          label="Phone number or Email"
          placeholder="Enter your details"
          value={identifier}
          onChangeText={setIdentifier}
          keyboardType="email-address"
          autoCapitalize="none"
          textContentType="username"
          returnKeyType="done"
          onSubmitEditing={handleSubmit}
        />
        <Button
          label="Send reset code"
          onPress={handleSubmit}
          loading={loading}
          disabled={identifier.trim() === ''}
        />
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.xl,
  },
});
