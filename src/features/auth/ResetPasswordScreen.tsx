import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, OtpInput, TextField } from '@/components/ui';
import { Colors, Spacing } from '@/theme';

import { AuthShell } from './components/AuthShell';

export interface ResetPasswordScreenProps {
  onBack?: () => void;
  onSubmit?: (values: { code: string; password: string }) => void;
  loading?: boolean;
  error?: string | null;
}

export function ResetPasswordScreen({
  onBack,
  onSubmit,
  loading,
  error,
}: ResetPasswordScreenProps) {
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [touched, setTouched] = useState(false);

  const mismatch = confirm !== '' && password !== confirm;
  const canSubmit = code.length === 6 && password.length >= 6 && password === confirm;

  const handleSubmit = () => {
    setTouched(true);
    if (!canSubmit || loading) return;
    onSubmit?.({ code, password });
  };

  const validationHint =
    touched && !canSubmit
      ? code.length < 6
        ? 'Enter the 6-digit code from the message.'
        : password.length < 6
          ? 'Password must be at least 6 characters.'
          : 'Passwords do not match.'
      : null;

  return (
    <AuthShell
      title="Reset Password"
      subtitle="Enter the code we sent you and choose a new password."
      onBack={onBack}
      error={error ?? validationHint}
    >
      <View style={styles.form}>
        <View style={styles.otpBlock}>
          <AppText variant="label" color={Colors.heading}>
            Verification code
          </AppText>
          <OtpInput value={code} onChange={setCode} />
        </View>

        <TextField
          label="New password"
          placeholder="••••••••"
          value={password}
          onChangeText={setPassword}
          secure
          textContentType="newPassword"
          returnKeyType="next"
        />
        <TextField
          label="Confirm password"
          placeholder="••••••••"
          value={confirm}
          onChangeText={setConfirm}
          secure
          textContentType="newPassword"
          returnKeyType="done"
          onSubmitEditing={handleSubmit}
          labelTrailing={
            mismatch ? (
              <AppText variant="label" color={Colors.danger}>
                Doesn&apos;t match
              </AppText>
            ) : undefined
          }
        />

        <Button label="Reset password" onPress={handleSubmit} loading={loading} />
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.xl,
  },
  otpBlock: {
    gap: Spacing.md,
  },
});
