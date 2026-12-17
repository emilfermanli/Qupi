import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Button, OtpInput } from '@/components/ui';
import { Colors, Spacing } from '@/theme';

import { AuthShell } from './components/AuthShell';

const RESEND_SECONDS = 45;

export interface VerifyPhoneScreenProps {
  phone: string;
  onBack?: () => void;
  onVerify?: (code: string) => void;
  onResend?: () => void;
  loading?: boolean;
  error?: string | null;
}

export function VerifyPhoneScreen({
  phone,
  onBack,
  onVerify,
  onResend,
  loading,
  error,
}: VerifyPhoneScreenProps) {
  const [code, setCode] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const handleResend = () => {
    if (secondsLeft > 0) return;
    setSecondsLeft(RESEND_SECONDS);
    setCode('');
    onResend?.();
  };

  return (
    <AuthShell
      title="Verify Phone"
      subtitle={`Enter the 6-digit code we sent to ${phone}.`}
      onBack={onBack}
      error={error}
    >
      <View style={styles.form}>
        <OtpInput value={code} onChange={setCode} onComplete={(c) => onVerify?.(c)} />

        <Button
          label="Verify"
          onPress={() => onVerify?.(code)}
          loading={loading}
          disabled={code.length < 6}
        />

        <View style={styles.resendRow}>
          <AppText variant="body">Didn&apos;t get the code? </AppText>
          {secondsLeft > 0 ? (
            <AppText variant="label" color={Colors.textPlaceholder}>
              Resend in {secondsLeft}s
            </AppText>
          ) : (
            <Pressable onPress={handleResend} hitSlop={8}>
              <AppText variant="label" color={Colors.primary}>
                Resend code
              </AppText>
            </Pressable>
          )}
        </View>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.xl,
  },
  resendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
});
