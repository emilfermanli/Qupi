import { useRouter } from 'expo-router';

import { useUserStats } from '@/features/profile/api';
import { ProfileScreen } from '@/features/profile/ProfileScreen';
import { sportLabel } from '@/features/venues/api';
import { useAuth } from '@/lib/auth';

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export default function Profile() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { data: stats } = useUserStats();

  const handle = [user?.username ? `@${user.username}` : null, user?.city]
    .filter(Boolean)
    .join(' • ');

  // Most common skill level across the user's sports, shown on the card.
  const levels = Object.values(user?.skills ?? {});
  const skillLevel = levels.length > 0 ? capitalize(levels[0] as string) : '—';

  return (
    <ProfileScreen
      name={user?.name}
      username={user?.username ?? user?.name?.split(' ')[0]?.toLowerCase() ?? ''}
      handle={handle}
      stats={
        stats
          ? [
              { value: String(stats.bookings), label: 'Bookings' },
              { value: String(stats.games), label: 'Games' },
              { value: String(stats.tournaments), label: 'Tournaments' },
              { value: String(stats.reviews), label: 'Reviews' },
            ]
          : []
      }
      favoriteSports={(user?.favoriteSports ?? []).map(sportLabel)}
      skillLevel={skillLevel}
      onLogout={async () => {
        await signOut();
        router.replace('/');
      }}
      onEditProfile={() => router.push('/edit-profile')}
      onEditSports={() => router.push('/favorite-sports')}
      onEditSkills={() => router.push('/skills')}
      onHelp={() => router.push('/help')}
      onSavedVenues={() => router.push('/saved-venues')}
      onBookings={() => router.push('/bookings')}
      onPaymentMethods={() => router.push('/payment-methods')}
      onTournaments={() => router.push('/my-tournaments')}
      onPlayerRequests={() => router.push('/my-player-requests')}
      onSettings={() => router.push('/settings')}
    />
  );
}
