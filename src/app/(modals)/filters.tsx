import { useRouter } from 'expo-router';

import { FilterScreen, PRICE_BOUNDS } from '@/features/filters/FilterScreen';
import { useSports } from '@/features/venues/api';

export default function Filters() {
  const router = useRouter();
  const { data: sports } = useSports();
  return (
    <FilterScreen
      sportOptions={sports?.map((s) => ({ key: s.key, label: s.label }))}
      onClose={() => router.back()}
      onApply={(filters) => {
        router.dismiss();
        router.push({
          pathname: '/venues',
          params: {
            // Venue list supports a single sport filter chip row; pass the first.
            sport: filters.sports[0] ?? '',
            maxDistance: String(filters.maxDistance),
            // A handle resting on the slider bound means "no limit".
            minPrice: filters.minPrice > PRICE_BOUNDS.min ? String(filters.minPrice) : '',
            maxPrice: filters.maxPrice < PRICE_BOUNDS.max ? String(filters.maxPrice) : '',
            amenities: filters.amenities.join(','),
            availability: filters.availability,
          },
        });
      }}
    />
  );
}
