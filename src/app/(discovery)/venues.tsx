import { useLocalSearchParams, useRouter } from 'expo-router';

import { useDeviceLocation } from '@/features/home/api';
import type { VenueFilters } from '@/features/venues/api';
import { VenueListScreen } from '@/features/venues/VenueListScreen';

export default function Venues() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    sport?: string;
    q?: string;
    maxDistance?: string;
    minPrice?: string;
    maxPrice?: string;
    amenities?: string;
    availability?: string;
  }>();

  // Coordinates unlock per-venue distance and make the radius filter effective.
  const { coords } = useDeviceLocation();

  const initialFilters: VenueFilters = {
    lat: coords?.lat,
    lng: coords?.lng,
    sport: params.sport || undefined,
    q: params.q,
    maxDistance: params.maxDistance ? Number(params.maxDistance) : undefined,
    minPrice: params.minPrice ? Number(params.minPrice) : undefined,
    maxPrice: params.maxPrice ? Number(params.maxPrice) : undefined,
    amenities: params.amenities ? params.amenities.split(',') : undefined,
    availability: params.availability,
  };

  return (
    <VenueListScreen
      initialFilters={initialFilters}
      onBack={() => router.back()}
      onOpenFilters={() => router.push('/filters')}
      onOpenVenue={(venue) => router.push({ pathname: '/venue', params: { id: venue.id } })}
    />
  );
}
