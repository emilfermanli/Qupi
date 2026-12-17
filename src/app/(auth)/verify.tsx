import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { confirmPhoneOtp, requestPhoneOtp } from '@/features/auth/api';
import { VerifyPhoneScreen } from '@/features/auth/VerifyPhoneScreen';
import { api, ApiError, mapUser } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function Verify() {
  const router = useRouter();
  const { setUser } = useAuth();
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleVerify = async (code: string) => {
    if (!phone || loading) return;
    setLoading(true);
    setError(null);
    try {
      await confirmPhoneOtp({ phone, code });
      // Refresh the cached user so phoneVerified flips without a restart.
      try {
        const me = await api.get<any>('/users/me');
        setUser(mapUser(me?.user ?? me));
      } catch {
        // non-fatal — Settings shows stale phoneVerified until the next fetch
      }
      router.replace('/home');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Invalid code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!phone) return;
    try {
      await requestPhoneOtp(phone);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not resend the code.');
    }
  };

  return (
    <VerifyPhoneScreen
      phone={phone ?? ''}
      onBack={() => router.back()}
      onVerify={handleVerify}
      onResend={handleResend}
      loading={loading}
      error={error}
    />
  );
}
