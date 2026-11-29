import { useCallback, useEffect, useState } from 'react';
import * as Location from 'expo-location';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

// Default to Colombo/Rajagiriya center if GPS permission is denied or simulator has no location
const COLOMBO_FALLBACK: Coordinates = {
  latitude: 6.9096,
  longitude: 79.8955,
};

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

      const coords: Coordinates = {
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
      };
      setLocation(coords);
      return coords;
    } catch {
      return COLOMBO_FALLBACK;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshLocation();
  }, [refreshLocation]);

  return { location, hasPermission, loading, refreshLocation };
}
