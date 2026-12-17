import { useRouter } from 'expo-router';
import { useState } from 'react';

import { SignUpScreen, type SignUpFormValues } from '@/features/auth/SignUpScreen';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function SignUp() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignUp = async (values: SignUpFormValues) => {
    setLoading(true);
    setError(null);
    try {
      await signUp(values);
      // Phone verification comes right after registration.
      router.replace({ pathname: '/verify', params: { phone: values.phone } });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SignUpScreen
      onBack={() => router.back()}
      onSignUp={handleSignUp}
      onSignIn={() => router.replace('/')}
      loading={loading}
      error={error}
    />
  );
}
