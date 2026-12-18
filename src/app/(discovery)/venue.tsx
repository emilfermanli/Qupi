import { useLocalSearchParams, useRouter } from 'expo-router';

import {
  localDateKey,
  sportLabel,
  useFavoriteVenues,
  useToggleFavorite,
  useVenue,
  useVenueAvailability,
} from '@/features/venues/api';
import { VenueDetailsScreen } from '@/features/venue/VenueDetailsScreen';

const today = () => localDateKey();

export default function Venue() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const venueId = id ?? '';

  const { data: venue, isLoading } = useVenue(venueId);
  const { data: allSlots } = useVenueAvailability(venueId, today());
  const { data: saved } = useFavoriteVenues();
  const toggleFavorite = useToggleFavorite();

  // Availability spans every court; preview the first court so times don't repeat.
  const previewCourtId = venue?.courts?.[0]?.id ?? allSlots?.[0]?.courtId;
  const slots = allSlots?.filter((s) => !previewCourtId || s.courtId === previewCourtId);
  // The venue payload has no "saved" flag — derive it from the saved-venues list.
  const isFavorite = venue?.isFavorite ?? !!saved?.some((v) => v.id === venueId);

  return (
    <VenueDetailsScreen
      venue={venue}
      slots={slots}
      reviews={venue?.reviews}
      loading={isLoading}
      favorite={isFavorite}
      sportLabel={sportLabel}
      onToggleFavorite={() =>
        toggleFavorite.mutate({ venueId, isFavorite })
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
