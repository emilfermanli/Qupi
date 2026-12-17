import { useLocalSearchParams, useRouter } from 'expo-router';

import {
  sportLabel,
  useToggleFavorite,
  useVenue,
  useVenueAvailability,
  useVenueReviews,
} from '@/features/venues/api';
import { VenueDetailsScreen } from '@/features/venue/VenueDetailsScreen';

const today = () => new Date().toISOString().slice(0, 10);

export default function Venue() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const venueId = id ?? 'olympic-star';

  const { data: venue, isLoading } = useVenue(venueId);
  const { data: slots } = useVenueAvailability(venueId, today());
  const { data: reviews } = useVenueReviews(venueId);
  const toggleFavorite = useToggleFavorite();

  return (
    <VenueDetailsScreen
      venue={venue}
      slots={slots}
      reviews={reviews}
      loading={isLoading}
      favorite={venue?.isFavorite ?? false}
      sportLabel={sportLabel}
      onToggleFavorite={() =>
        toggleFavorite.mutate({ venueId, isFavorite: venue?.isFavorite ?? false })
      }
      onBack={() => router.back()}
      onReserve={(slotId) =>
        router.push({
          pathname: '/booking',
          params: { venueId, slotId: slotId ?? '', date: today() },
        })
      }
    />
  );
}
