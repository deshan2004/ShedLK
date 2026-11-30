import { Linking, Platform } from 'react-native';

const EARTH_RADIUS_METERS = 6371000;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Calculates the great-circle distance between two coordinates in meters using the Haversine formula.
 */
export function getDistanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_METERS * c;
}

export const GEOFENCE_RADIUS_METERS = 100;

export function isWithinGeofence(
  userLat: number,
  userLng: number,
  stationLat: number,
  stationLng: number,
  maxMeters: number = GEOFENCE_RADIUS_METERS
): { allowed: boolean; distanceMeters: number } {
  const distanceMeters = getDistanceMeters(userLat, userLng, stationLat, stationLng);
  return {
    allowed: distanceMeters <= maxMeters,
    distanceMeters: Math.round(distanceMeters),
  };
}

/**
 * Opens Google Maps (or Apple Maps / web fallback) with turn-by-turn directions
 * from the user's current coordinates to the selected fuel station.
 */
export async function openStationNavigation(
  latitude: number,
  longitude: number,
  origin?: { latitude: number; longitude: number }
): Promise<void> {
  const originParam = origin
    ? `${origin.latitude},${origin.longitude}`
    : '';

  const googleMapsUrl =
    Platform.OS === 'ios'
      ? `comgooglemaps://?${originParam ? `saddr=${originParam}&` : ''}daddr=${latitude},${longitude}&directionsmode=driving`
      : `google.navigation:q=${latitude},${longitude}`;

  const canOpenGoogle = await Linking.canOpenURL(googleMapsUrl);
  if (canOpenGoogle) {
    await Linking.openURL(googleMapsUrl);
    return;
  }

  if (Platform.OS === 'ios') {
    const appleMapsUrl = `maps://?${originParam ? `saddr=${originParam}&` : ''}daddr=${latitude},${longitude}&dirflg=d`;
    const canOpenApple = await Linking.canOpenURL(appleMapsUrl);
    if (canOpenApple) {
      await Linking.openURL(appleMapsUrl);
      return;
    }
  }

  const webUrl = `https://www.google.com/maps/dir/?api=1&${originParam ? `origin=${originParam}&` : ''}destination=${latitude},${longitude}&travelmode=driving`;
  await Linking.openURL(webUrl);
}
