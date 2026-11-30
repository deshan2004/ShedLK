import { useCallback, useEffect, useState } from 'react';
import * as Location from 'expo-location';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

// Default to Colombo/Rajagiriya center if GPS permission is denied or simulator is outside Sri Lanka
const COLOMBO_FALLBACK: Coordinates = {
  latitude: 6.9096,
  longitude: 79.8955,
};

function isInsideSriLanka(lat: number, lng: number): boolean {
  return lat >= 5.5 && lat <= 10.2 && lng >= 79.2 && lng <= 82.2;
}

export function useLocation() {
  const [location, setLocation] = useState<Coordinates>(COLOMBO_FALLBACK);
  const [hasPermission, setHasPermission] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshLocation = useCallback(async () => {
    try {
      setLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setHasPermission(false);
        return COLOMBO_FALLBACK;
      }
      setHasPermission(true);

      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const { latitude, longitude } = current.coords;
      const coords: Coordinates = isInsideSriLanka(latitude, longitude)
        ? { latitude, longitude }
        : COLOMBO_FALLBACK;
      setLocation(coords);
      return coords;
    } catch {
      return COLOMBO_FALLBACK;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let subscription: Location.LocationSubscription | null = null;
    let mounted = true;

    (async () => {
      await refreshLocation();
      const { status } = await Location.getForegroundPermissionsAsync();
      if (status !== 'granted' || !mounted) return;

      subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          distanceInterval: 50,
          timeInterval: 10000,
        },
        (pos) => {
          if (!mounted) return;
          const { latitude, longitude } = pos.coords;
          if (isInsideSriLanka(latitude, longitude)) {
            setLocation({ latitude, longitude });
          }
        }
      );
    })();

    return () => {
      mounted = false;
      subscription?.remove();
    };
  }, [refreshLocation]);

  return { location, hasPermission, loading, refreshLocation };
}
