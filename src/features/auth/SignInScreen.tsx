import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Button, Divider, GoogleIcon, TextField } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface SignInScreenProps {
  onBack?: () => void;
  onForgotPassword?: () => void;
  onSignIn?: (credentials: { identifier: string; password: string }) => void;
  onGoogle?: () => void;
  onApple?: () => void;
  onCreateAccount?: () => void;
}

/** Avatar rings shown in the footer, matching the Figma accent colors. */
const FOOTER_RINGS = [Colors.ringCoral, Colors.ringMint, Colors.ringGreen];

export function SignInScreen({
  onBack,
  onForgotPassword,
  onSignIn,
  onGoogle,
  onApple,
  onCreateAccount,
}: SignInScreenProps) {
  const insets = useSafeAreaInsets();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const handleSignIn = useCallback(() => {
    onSignIn?.({ identifier, password });
  }, [identifier, password, onSignIn]);

  return (
    <LinearGradient
      colors={[Colors.screenTop, Colors.screen]}
      style={styles.flex}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <Pressable
          onPress={onBack}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={styles.backButton}
        >
          <Ionicons name="chevron-back" size={24} color={Colors.primary} />
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingBottom: insets.bottom + Spacing.xxxl },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Hero */}
          <View style={styles.hero}>
            <AppText variant="h1" style={styles.center}>
              Welcome Back
            </AppText>
            <AppText variant="body" style={styles.center}>
              Access your fan-group and live events.
            </AppText>
          </View>

          {/* Bento card */}
          <View style={styles.card}>
            <View style={styles.form}>
              <TextField
                label="Phone number or Email"
                placeholder="Enter your details"
                value={identifier}
                onChangeText={setIdentifier}
                keyboardType="email-address"
                textContentType="username"
                returnKeyType="next"
              />

              <TextField
                label="Password"
                placeholder="••••••••"
                value={password}
                onChangeText={setPassword}
                secure
                textContentType="password"
                returnKeyType="done"
                onSubmitEditing={handleSignIn}
                labelTrailing={
                  <Pressable onPress={onForgotPassword} hitSlop={8}>
                    <AppText variant="label" color={Colors.primary}>
                      Forgot password?
                    </AppText>
                  </Pressable>
                }
              />

              <Button label="Sign in" onPress={handleSignIn} />
            </View>

            <View style={styles.dividerWrap}>
              <Divider label="OR CONTINUE WITH" />
            </View>

            <View style={styles.socialRow}>
              <Button
                label="Google"
                variant="outline"
                fullWidth={false}
                style={styles.socialButton}
                onPress={onGoogle}
                icon={<GoogleIcon size={20} />}
              />
              <Button
                label="Apple"
                variant="outline"
                fullWidth={false}
                style={styles.socialButton}
                onPress={onApple}
                icon={
                  <Ionicons name="logo-apple" size={18} color={Colors.heading} />
                }
              />
            </View>
          </View>

          {/* Create account */}
          <View style={styles.createRow}>
            <AppText variant="body">Don&apos;t have an account? </AppText>
            <Pressable onPress={onCreateAccount} hitSlop={8}>
              <AppText variant="label" color={Colors.primary}>
                Create new account
              </AppText>
            </Pressable>
          </View>

          {/* Footer avatar rings */}
          <View style={styles.footer}>
            {FOOTER_RINGS.map((ring, i) => (
              <View
                key={ring}
                style={[
                  styles.ring,
                  { borderColor: ring },
                  i > 0 && styles.ringOverlap,
                ]}
              />
            ))}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  center: {
    textAlign: 'center',
  },
  header: {
    height: 64,
    paddingHorizontal: Spacing.lg,
    justifyContent: 'center',
  },
  backButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xxxl,
    gap: Spacing.xxxl,
  },
  hero: {
    gap: Spacing.xs,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    padding: Spacing.xl,
    // subtle lift for the bento card
    shadowColor: '#231043',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 3,
  },
  form: {
    gap: Spacing.xl,
  },
  dividerWrap: {
    marginVertical: Spacing.xxxl,
  },
  socialRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  socialButton: {
    flex: 1,
  },
  createRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  ring: {
    width: 48,
    height: 48,
    borderRadius: Radius.pill,
    borderWidth: 2,
    backgroundColor: Colors.inputBg,
  },
  ringOverlap: {
    marginLeft: -Spacing.md,
  },
});
