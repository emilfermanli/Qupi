import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Button, Checkbox, TextField } from '@/components/ui';
import { Colors, Spacing } from '@/theme';

import { AuthShell } from './components/AuthShell';

// Venue owners are managed outside this app — every account registers as a player.
export type UserType = 'player';

export interface SignUpFormValues {
  name: string;
  phone: string;
  email?: string;
  password: string;
  userType: UserType;
}

export interface SignUpScreenProps {
  onBack?: () => void;
  onSignUp?: (values: SignUpFormValues) => void;
  onSignIn?: () => void;
  loading?: boolean;
  error?: string | null;
}

export function SignUpScreen({ onBack, onSignUp, onSignIn, loading, error }: SignUpScreenProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [touched, setTouched] = useState(false);

  const passwordsMatch = password === confirmPassword;
  const canSubmit =
    name.trim() !== '' &&
    phone.trim() !== '' &&
    password.length >= 6 &&
    passwordsMatch &&
    termsAccepted;

  const handleSubmit = useCallback(() => {
    setTouched(true);
    if (!canSubmit || loading) return;
    onSignUp?.({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      password,
      userType: 'player',
    });
  }, [canSubmit, loading, name, phone, email, password, onSignUp]);

  const validationHint =
    touched && !canSubmit
      ? password.length < 6
        ? 'Password must be at least 6 characters.'
        : !passwordsMatch
          ? 'Passwords do not match.'
          : !termsAccepted
            ? 'Please accept the terms to continue.'
            : 'Please fill in your name and phone number.'
      : null;

  return (
    <AuthShell
      title="Create Account"
      subtitle="Join Qupi to book venues and find your next game."
      onBack={onBack}
      error={error ?? validationHint}
      footer={
        <View style={styles.footerRow}>
          <AppText variant="body">Already have an account? </AppText>
          <Pressable onPress={onSignIn} hitSlop={8}>
            <AppText variant="label" color={Colors.primary}>
              Sign in
            </AppText>
          </Pressable>
        </View>
      }
    >
      <View style={styles.form}>
        <TextField
          label="Full name"
          placeholder="Your name"
          value={name}
          onChangeText={setName}
          textContentType="name"
          returnKeyType="next"
        />
        <TextField
          label="Phone number"
          placeholder="+994 50 000 00 00"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          textContentType="telephoneNumber"
          returnKeyType="next"
        />
        <TextField
          label="Email (optional)"
          placeholder="you@example.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          textContentType="emailAddress"
          returnKeyType="next"
        />
        <TextField
          label="Password"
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
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secure
          textContentType="newPassword"
          returnKeyType="done"
          onSubmitEditing={handleSubmit}
          labelTrailing={
            confirmPassword !== '' && !passwordsMatch ? (
              <AppText variant="label" color={Colors.danger}>
                Doesn&apos;t match
              </AppText>
            ) : undefined
          }
        />

        <Checkbox
          checked={termsAccepted}
          onChange={setTermsAccepted}
          label="I agree to the Terms of Service and Privacy Policy"
        />

        <Button label="Create account" onPress={handleSubmit} loading={loading} />
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.xl,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
});
