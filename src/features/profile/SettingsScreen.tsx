import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, ListRow, ScreenHeader, Toggle } from '@/components/ui';
import type { NotificationPreference, PrivacySettings } from '@/lib/api';
import { Colors, Radius, Spacing, type ColorScheme } from '@/theme';

import { ListSection } from './components/ListSection';

const menuIcon = (name: keyof typeof Ionicons.glyphMap) => (
  <Ionicons name={name} size={18} color={Colors.textBody} />
);

const PRIVACY_ROWS: { key: keyof PrivacySettings; label: string }[] = [
  { key: 'profileVisible', label: 'Profile visible in community' },
  { key: 'allowMessages', label: 'Allow messages' },
  { key: 'showActivity', label: 'Show my activity' },
  { key: 'showPresence', label: 'Show online status' },
];

export type NotificationChannel = 'push' | 'email' | 'sms';

function categoryLabel(category: string): string {
  const c = category.toLowerCase().replace(/_/g, ' ');
  return c.charAt(0).toUpperCase() + c.slice(1);
}

export interface SettingsScreenProps {
  phoneVerified?: boolean;
  theme?: ColorScheme;
  privacy?: PrivacySettings;
  notificationPrefs?: NotificationPreference[];
  onToggleTheme?: (dark: boolean) => void;
  onTogglePrivacy?: (key: keyof PrivacySettings, value: boolean) => void;
  onToggleNotificationPref?: (
    category: string,
    channel: NotificationChannel,
    value: boolean,
  ) => void;
  onBack?: () => void;
  onEditProfile?: () => void;
  onChangePassword?: () => void;
  onPaymentMethods?: () => void;
  onRevokeSessions?: () => void;
  onHelp?: () => void;
  onDeleteAccount?: () => void;
  onLogout?: () => void;
}

export function SettingsScreen({
  phoneVerified,
  theme = 'light',
  privacy,
  notificationPrefs = [],
  onToggleTheme,
  onTogglePrivacy,
  onToggleNotificationPref,
  onBack,
  onEditProfile,
  onChangePassword,
  onPaymentMethods,
  onRevokeSessions,
  onHelp,
  onDeleteAccount,
  onLogout,
}: SettingsScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Settings" onBack={onBack} />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + Spacing.xxxl }]}
        showsVerticalScrollIndicator={false}
      >
        <ListSection title="Account">
          <ListRow label="Edit Profile" icon={menuIcon('person-outline')} onPress={onEditProfile} />
          <ListRow
            label="Change Password"
            icon={menuIcon('key-outline')}
            divided
            onPress={onChangePassword}
          />
          <ListRow
            label={phoneVerified ? 'Phone Verified ✓' : 'Verify Phone'}
            icon={menuIcon('call-outline')}
            divided
          />
          <ListRow
            label="Sign out other devices"
            icon={menuIcon('phone-portrait-outline')}
            divided
            onPress={onRevokeSessions}
          />
        </ListSection>

        <ListSection title="Preferences">
          <ListRow label="Payment Methods" icon={menuIcon('card-outline')} onPress={onPaymentMethods} />
          <ListRow label="Language — English" icon={menuIcon('globe-outline')} divided />
          <ListRow
            label="Dark Mode"
            icon={menuIcon(theme === 'dark' ? 'moon-outline' : 'sunny-outline')}
            divided
            trailing={<Toggle value={theme === 'dark'} onChange={onToggleTheme} />}
          />
        </ListSection>

        {privacy ? (
          <ListSection title="Privacy">
            {PRIVACY_ROWS.map((row, i) => (
              <ListRow
                key={row.key}
                label={row.label}
                icon={menuIcon('shield-outline')}
                divided={i > 0}
                trailing={
                  <Toggle
                    value={privacy[row.key]}
                    onChange={(value) => onTogglePrivacy?.(row.key, value)}
                  />
                }
              />
            ))}
          </ListSection>
        ) : null}

        {notificationPrefs.length > 0 ? (
          <ListSection title="Notifications">
            <View style={styles.prefsHeader}>
              <View style={styles.prefsLabelCol} />
              {(['push', 'email', 'sms'] as const).map((channel) => (
                <View key={channel} style={styles.prefsChannelCol}>
                  <AppText variant="caption">{channel.toUpperCase()}</AppText>
                </View>
              ))}
            </View>
            {notificationPrefs.map((pref, i) => (
              <View key={pref.category} style={[styles.prefsRow, i > 0 && styles.prefsRowDivided]}>
                <AppText variant="body" numberOfLines={1} style={styles.prefsLabelCol}>
                  {categoryLabel(pref.category)}
                </AppText>
                {(['push', 'email', 'sms'] as const).map((channel) => (
                  <View key={channel} style={styles.prefsChannelCol}>
                    <Toggle
                      value={pref[channel]}
                      onChange={(value) => onToggleNotificationPref?.(pref.category, channel, value)}
                    />
                  </View>
                ))}
              </View>
            ))}
          </ListSection>
        ) : null}

        <ListSection title="Support & Legal">
          <ListRow label="Help & Support" icon={menuIcon('help-circle-outline')} onPress={onHelp} />
          <ListRow label="Terms of Service" icon={menuIcon('document-text-outline')} divided />
          <ListRow label="Privacy Policy" icon={menuIcon('shield-checkmark-outline')} divided />
        </ListSection>

        {/* Danger zone. "Delete Account" is hidden — the backend has no
            account-deletion endpoint yet (DELETE /me is not in the Swagger). */}
        <View style={styles.dangerZone}>
          <Pressable
            onPress={onLogout}
            accessibilityRole="button"
            style={({ pressed }) => [styles.dangerBtn, pressed && styles.pressed]}
          >
            <Ionicons name="log-out-outline" size={18} color={Colors.danger} />
            <AppText variant="label" color={Colors.danger}>
              Logout
            </AppText>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.screen,
  },
  scroll: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.base,
  },
  prefsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
  },
  prefsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
  },
  prefsRowDivided: {
    borderTopWidth: 1,
    borderTopColor: Colors.hairline,
  },
  prefsLabelCol: {
    flex: 1,
  },
  prefsChannelCol: {
    width: 64,
    alignItems: 'center',
  },
  dangerZone: {
    gap: Spacing.md,
    marginTop: Spacing.base,
  },
  dangerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    height: 52,
    borderRadius: Radius.pill,
    backgroundColor: Colors.dangerSurface,
  },
  pressed: {
    opacity: 0.8,
  },
});
