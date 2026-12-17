import { useQuery } from '@tanstack/react-query';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';

import { api, mapHomePayload } from '@/lib/api';

type Coords = { lat: number; lng: number } | null;

/** One-shot best-effort device location; null when permission is denied. */
export function useDeviceLocation(): { coords: Coords; ready: boolean } {
  const [coords, setCoords] = useState<Coords>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const pos = await Location.getLastKnownPositionAsync();
          const point =
            pos ?? (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low }));
          if (!cancelled && point) {
            setCoords({ lat: point.coords.latitude, lng: point.coords.longitude });
          }
        }
      } catch {
        // keep coords null — the API falls back to the city param
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { coords, ready };
}

export function useHome(city?: string) {
  const { coords, ready } = useDeviceLocation();

  return useQuery({
    queryKey: ['home', coords, city ?? null],
    queryFn: async () =>
      mapHomePayload(
        await api.get<unknown>('/home', {
          lat: coords?.lat,
          lng: coords?.lng,
          city: coords ? undefined : city,
        }),
      ),
    // Wait until the permission prompt resolved so we don't double-fetch.
    enabled: ready,
  });
}
