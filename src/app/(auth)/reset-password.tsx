import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { resetPassword } from '@/features/auth/api';
import { ResetPasswordScreen } from '@/features/auth/ResetPasswordScreen';
import { ApiError } from '@/lib/api';

export default function ResetPassword() {
  const router = useRouter();
  const { identifier } = useLocalSearchParams<{ identifier: string }>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async ({ code, password }: { code: string; password: string }) => {
    if (!identifier) return;
    setLoading(true);
    setError(null);
    try {
      await resetPassword({ identifier, code, password });
      router.replace('/');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ResetPasswordScreen
      onBack={() => router.back()}
      onSubmit={handleSubmit}
      loading={loading}
      error={error}
    />
  );
}
