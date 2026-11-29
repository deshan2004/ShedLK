import type { FuelCompany, FuelStatus, FuelType, QueueLevel } from '@/src/types/database';

export const FUEL_COMPANIES: FuelCompany[] = [
  'CEYPETCO',
  'LIOC',
  'Sinopec',
  'RM Parks (Shell)',
];

export const FUEL_TYPES: FuelType[] = [
  'Petrol 92',
  'Petrol 95',
  'Auto Diesel',
  'Super Diesel',
  'Kerosene',
];

export const QUEUE_LEVELS: QueueLevel[] = [
  'No Queue',
  'Short (5-15 mins)',
  'Medium (15-45 mins)',
  'Long (45+ mins)',
];

export const COMPANY_BADGE_COLORS: Record<FuelCompany, { bg: string; text: string }> = {
  CEYPETCO: { bg: '#DC2626', text: '#FFFFFF' },
  LIOC: { bg: '#2563EB', text: '#FFFFFF' },
  Sinopec: { bg: '#E11D48', text: '#FFFFFF' },
  'RM Parks (Shell)': { bg: '#F59E0B', text: '#111827' },
};

export type MarkerColorState = 'green' | 'yellow' | 'red';

/**
 * Determines the map marker color for a station, optionally scoped to a selected fuel type.
 * - Green: Fuel available & No Queue or Short queue
 * - Yellow: Fuel available & Medium or Long queue
 * - Red: Out of stock
 */
export function getStationMarkerColor(
  fuelStatuses: FuelStatus[],
  selectedFuel?: FuelType | null
): MarkerColorState {
  const relevant = selectedFuel
    ? fuelStatuses.filter((fs) => fs.fuel_type === selectedFuel)
    : fuelStatuses;

  const available = relevant.filter((fs) => fs.is_available);
  if (available.length === 0) {
    return 'red';
  }

  const hasFastQueue = available.some(
    (fs) => fs.queue_level === 'No Queue' || fs.queue_level === 'Short (5-15 mins)'
  );

  return hasFastQueue ? 'green' : 'yellow';
}

export const MARKER_HEX: Record<MarkerColorState, string> = {
  green: '#16A34A',
  yellow: '#EAB308',
  red: '#DC2626',
};
