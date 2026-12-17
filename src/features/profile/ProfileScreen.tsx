import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppBottomNav } from '@/components/navigation/AppBottomNav';
import { AppText, ListRow, ScreenHeader } from '@/components/ui';
import { Colors, Spacing } from '@/theme';

import { ListSection } from './components/ListSection';
import { FavoriteSportsCard, SkillLevelCard } from './components/PreferenceCards';
import { ProfileHeader, type ProfileBadge } from './components/ProfileHeader';
import { StatsRow } from './components/StatsRow';

// Achievement badges are hidden until the backend provides them — no endpoint yet.
const BADGES: ProfileBadge[] = [];

const menuIcon = (name: keyof typeof Ionicons.glyphMap) => (
  <Ionicons name={name} size={18} color={Colors.textBody} />
);

export interface ProfileScreenProps {
  name?: string;
  username?: string;
  handle?: string;
  stats?: { value: string; label: string }[];
  favoriteSports?: string[];
  skillLevel?: string;
  onLogout?: () => void;
  onEditProfile?: () => void;
  onEditSports?: () => void;
  onEditSkills?: () => void;
  onHelp?: () => void;
  onBookings?: () => void;
  onPlayerRequests?: () => void;
  onTournaments?: () => void;
  onSavedVenues?: () => void;
  onPaymentMethods?: () => void;
  onSettings?: () => void;
}

export function ProfileScreen({
  name = '—',
  username = '',
  handle = '',
  stats = [],
  favoriteSports = [],
  skillLevel = '—',
  onLogout,
  onEditProfile,
  onEditSports,
  onEditSkills,
  onHelp,
  onBookings,
  onPlayerRequests,
  onTournaments,
  onSavedVenues,
  onPaymentMethods,
  onSettings,
}: ProfileScreenProps) {
  return (
    <LinearGradient colors={[Colors.screenTop, Colors.screen]} style={styles.flex}>
      {/* Top bar — the user's handle, Instagram-style, with a bookings shortcut */}
      <ScreenHeader
        title={username}
        right={
          <Pressable
            onPress={onBookings}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="My bookings"
            style={styles.headerIcon}
          >
            <Ionicons name="calendar-outline" size={22} color={Colors.primary} />
          </Pressable>
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        <ProfileHeader name={name} handle={handle} badges={BADGES} onEdit={onEditProfile} />

        <StatsRow stats={stats} />

        <View style={styles.preferences}>
          <FavoriteSportsCard sports={favoriteSports} onPress={onEditSports} />
          <SkillLevelCard level={skillLevel} onPress={onEditSkills} />
        </View>

        <ListSection title="My Activity">
          <ListRow label="My Bookings" icon={menuIcon('calendar-outline')} onPress={onBookings} />
          <ListRow
            label="My Player Requests"
            icon={menuIcon('people-outline')}
            divided
            onPress={onPlayerRequests}
          />
          <ListRow
            label="My Tournaments"
            icon={menuIcon('trophy-outline')}
            divided
            onPress={onTournaments}
          />
        </ListSection>

        <ListSection title="Saved & Payments">
          <ListRow label="Saved Venues" icon={menuIcon('bookmark-outline')} onPress={onSavedVenues} />
          <ListRow
            label="Payment Methods"
            icon={menuIcon('card-outline')}
            divided
            onPress={onPaymentMethods}
          />
        </ListSection>

        <ListSection title="Account">
          <ListRow label="Settings" icon={menuIcon('settings-outline')} onPress={onSettings} />
          <ListRow label="Help & Support" icon={menuIcon('help-circle-outline')} divided onPress={onHelp} />
        </ListSection>

        <Pressable
          onPress={onLogout}
          accessibilityRole="button"
          style={({ pressed }) => [styles.logout, pressed && styles.logoutPressed]}
        >
          <Ionicons name="log-out-outline" size={18} color={Colors.danger} />
          <AppText variant="label" color={Colors.danger}>
            Logout
          </AppText>
        </Pressable>
      </ScrollView>

      <AppBottomNav />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  headerIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  preferences: {
    gap: Spacing.base,
  },
  logout: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    borderRadius: 32,
    backgroundColor: Colors.dangerSurface,
    paddingVertical: Spacing.base,
  },
  logoutPressed: {
    opacity: 0.7,
  },
});
