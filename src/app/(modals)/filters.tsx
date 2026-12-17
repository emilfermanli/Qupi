import { useRouter } from 'expo-router';

import { FilterScreen } from '@/features/filters/FilterScreen';

export default function Filters() {
  const router = useRouter();
  return (
    <FilterScreen
      onClose={() => router.back()}
      onApply={(filters) => {
        router.dismiss();
        router.push({
          pathname: '/venues',
          params: {
            // Venue list supports a single sport filter chip row; pass the first.
            sport: filters.sports[0] ?? '',
            maxDistance: String(filters.maxDistance),
            minPrice: String(filters.minPrice),
            maxPrice: String(filters.maxPrice),
            amenities: filters.amenities.join(','),
            availability: filters.availability,
          },
        });
      }}
    />
  );
}
