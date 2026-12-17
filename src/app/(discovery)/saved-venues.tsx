import { useRouter } from 'expo-router';

import { SavedVenuesScreen } from '@/features/venues/SavedVenuesScreen';

export default function SavedVenues() {
  const router = useRouter();

  return (
    <SavedVenuesScreen
      onBack={() => router.back()}
      onOpenVenue={(venue) => router.push({ pathname: '/venue', params: { id: venue.id } })}
      onExplore={() => router.replace('/explore')}
    />
  );
}
