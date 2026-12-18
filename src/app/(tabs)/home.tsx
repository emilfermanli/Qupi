import { useRouter } from 'expo-router';

import { useHome } from '@/features/home/api';
import { MORE_CATEGORY, sportIcon } from '@/features/home/data';
import { HomeScreen } from '@/features/home/HomeScreen';
import { sportLabel, venueMeta, venuePrice } from '@/features/venues/api';
import { useAuth } from '@/lib/auth';
import { Colors } from '@/theme';

const GROUP_ACCENTS = [Colors.teal, Colors.green, Colors.coral];

function formatWhen(iso: string): string {
  return new Date(iso).toLocaleDateString([], {
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function Home() {
  const router = useRouter();
  const { user } = useAuth();
  const { data: home } = useHome(user?.city ?? 'Baku');

  return (
    <HomeScreen
      userName={user?.name.split(' ')[0] ?? ''}
      location={user?.city ?? ''}
      categories={
        home?.sports.length
          ? [
              ...home.sports.map((key) => ({
                key,
                label: sportLabel(key),
                icon: sportIcon(key),
              })),
              MORE_CATEGORY,
            ]
          : undefined
      }
      venues={(home?.nearbyVenues ?? []).map((v) => ({
        id: v.id,
        name: v.name,
        meta: venueMeta(v),
        price: venuePrice(v),
        rating: v.rating.toFixed(1),
        image: v.photos[0],
      }))}
      playerGroups={(home?.lookingForPlayers ?? []).map((r, i) => ({
        id: r.id,
        title: `${sportLabel(r.sport)} @ ${r.venueName}`,
        meta: `${r.spotsLeft} spots left • ${formatWhen(r.startsAt)}`,
        accent: GROUP_ACCENTS[i % GROUP_ACCENTS.length],
      }))}
      onOpenVenue={(id) => router.push({ pathname: '/venue', params: { id } })}
      onOpenFilters={() => router.push('/filters')}
      onSelectCategory={(key) => router.push({ pathname: '/venues', params: { sport: key } })}
      onSeeAllVenues={() => router.push('/venues')}
      onOpenPlayerGroup={(id) => router.push({ pathname: '/player-request', params: { id } })}
      onDiscoverGroups={() => router.push('/community')}
      onOpenBookings={() => router.push('/bookings')}
      onOpenNotifications={() => router.push('/notifications')}
      onOpenMessages={() => router.push('/inbox')}
    />
  );
}
