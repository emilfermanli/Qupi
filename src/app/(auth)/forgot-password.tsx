import { useRouter } from 'expo-router';
import { useState } from 'react';

import { requestPasswordReset } from '@/features/auth/api';
import { ForgotPasswordScreen } from '@/features/auth/ForgotPasswordScreen';
import { ApiError } from '@/lib/api';

export default function ForgotPassword() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (identifier: string) => {
    setLoading(true);
    setError(null);
    try {
      await requestPasswordReset(identifier);
      router.replace({ pathname: '/reset-password', params: { identifier } });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ForgotPasswordScreen
      onBack={() => router.back()}
      onSubmit={handleSubmit}
      loading={loading}
      error={error}
    />
  );
}
