import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';

import { revokeSessions } from '@/features/auth/api';
import {
  useNotificationPreferences,
  useUpdateNotificationPreferences,
  useUpdatePrivacy,
} from '@/features/profile/api';
import { SettingsScreen } from '@/features/profile/SettingsScreen';
import { api, ApiError } from '@/lib/api';
import type { PrivacySettings } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { getStoredScheme, switchTheme, type ColorScheme } from '@/theme';

export default function Settings() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [scheme, setScheme] = useState<ColorScheme>('light');

  // No GET privacy endpoint — start from the server defaults, PATCH echoes back.
  const [privacy, setPrivacy] = useState<PrivacySettings>({
    profileVisible: true,
    allowMessages: true,
    showActivity: true,
    showPresence: true,
  });
  const updatePrivacy = useUpdatePrivacy();
  const { data: notificationPrefs } = useNotificationPreferences();
  const updateNotificationPrefs = useUpdateNotificationPreferences();

  const handleTogglePrivacy = (key: keyof PrivacySettings, value: boolean) => {
    const previous = privacy;
    const next = { ...privacy, [key]: value };
    setPrivacy(next);
    updatePrivacy.mutate(
      { [key]: value },
      {
        onSuccess: (echoed) => setPrivacy({ ...next, ...echoed }),
        onError: () => setPrivacy(previous),
      },
    );
  };

  const handleRevokeSessions = () => {
    Alert.alert('Sign out other devices', 'All sessions except this one will be signed out.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: async () => {
          try {
            await revokeSessions({ allOthers: true });
            Alert.alert('Done', 'Other devices have been signed out.');
          } catch (e) {
            Alert.alert(
              'Could not sign out',
              e instanceof ApiError ? e.message : 'Something went wrong. Please try again.',
            );
          }
        },
      },
    ]);
  };

  useEffect(() => {
    getStoredScheme().then(setScheme);
  }, []);

  const handleToggleTheme = (dark: boolean) => {
    const next: ColorScheme = dark ? 'dark' : 'light';
    setScheme(next);
    // Persists the choice, swaps the palette and reloads the JS bundle so
    // every screen re-evaluates its styles with the new colors.
    switchTheme(next);
  };

  const handleLogout = async () => {
    await signOut();
    router.replace('/');
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete account',
      'This permanently deletes your account, bookings and data. This cannot be undone.',
      [
        { text: 'Keep account', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete('/me');
              await handleLogout();
            } catch (e) {
              Alert.alert(
                'Could not delete',
                e instanceof ApiError ? e.message : 'Something went wrong. Please try again.',
              );
            }
          },
        },
      ],
    );
  };

  return (
    <SettingsScreen
      phoneVerified={user?.phoneVerified}
      theme={scheme}
      privacy={privacy}
      notificationPrefs={notificationPrefs ?? []}
      onToggleTheme={handleToggleTheme}
      onTogglePrivacy={handleTogglePrivacy}
      onToggleNotificationPref={(category, channel, value) =>
        updateNotificationPrefs.mutate(
          (notificationPrefs ?? []).map((p) =>
            p.category === category ? { ...p, [channel]: value } : p,
          ),
        )
      }
      onBack={() => router.back()}
      onEditProfile={() => router.push('/edit-profile')}
      onChangePassword={() => router.push('/forgot-password')}
      onPaymentMethods={() => router.push('/payment-methods')}
      onRevokeSessions={handleRevokeSessions}
      onHelp={() => router.push('/help')}
      onDeleteAccount={handleDeleteAccount}
      onLogout={handleLogout}
    />
  );
}
