import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { SignInScreen } from '@/features/auth/SignInScreen';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function SignIn() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleSignIn = async ({
    identifier,
    password,
  }: {
    identifier: string;
    password: string;
  }) => {
    if (loading) return;
    if (!identifier.trim() || !password) {
      Alert.alert('Sign in', 'Please enter your phone/email and password.');
      return;
    }
    setLoading(true);
    try {
      await signIn(identifier.trim(), password);
      router.replace('/home');
    } catch (e) {
      Alert.alert(
        'Sign in failed',
        e instanceof ApiError ? e.message : 'Something went wrong. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SignInScreen
      onBack={() => router.back()}
      onSignIn={handleSignIn}
      onForgotPassword={() => router.push('/forgot-password')}
      onCreateAccount={() => router.push('/sign-up')}
      onGoogle={() => {
        // TODO: Google OAuth (needs backend OAuth config)
      }}
      onApple={() => {
        // TODO: Apple sign-in (needs backend OAuth config)
      }}
    />
  );
}
