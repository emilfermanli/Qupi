import { useRouter } from 'expo-router';

import { ExploreScreen } from '@/features/explore/ExploreScreen';
import { useSports, useVenues } from '@/features/venues/api';

export default function Explore() {
  const router = useRouter();
  const { data: venues } = useVenues();
  const { data: sports } = useSports();

  // Highest-rated venue headlines the "Trending Now" section.
  const top = venues?.length
    ? [...venues].sort((a, b) => b.rating - a.rating)[0]
    : null;

  return (
    <ExploreScreen
      categories={(sports ?? []).map((s) => ({
        key: s.key,
        label: s.label,
        count: s.venuesAvailable ?? 0,
      }))}
      trending={
        top
          ? {
              id: top.id,
              title: top.name,
              location: top.address,
              image: top.photos[0],
              rating: `${top.rating.toFixed(1)} (${top.reviewCount} reviews)`,
            }
          : null
      }
      onOpenVenue={(id) => router.push({ pathname: '/venue', params: { id } })}
      onOpenFilters={() => router.push('/filters')}
      onSelectCategory={(key) => router.push({ pathname: '/venues', params: { sport: key } })}
      onSeeAllVenues={() => router.push('/venues')}
      onOpenBookings={() => router.push('/bookings')}
      onOpenNotifications={() => router.push('/notifications')}
      onOpenMessages={() => router.push('/inbox')}
    />
  );
}
