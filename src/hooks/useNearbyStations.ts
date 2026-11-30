import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '@/src/lib/supabase';
import type { Station } from '@/src/types/database';
import type { Coordinates } from './useLocation';

const PREVIEW_STATIONS: Station[] = [
  {
    id: 'preview-1',
    name: 'LIOC Kollupitiya Service Station',
    company: 'LIOC',
    address: 'Marine Drive, Colombo 03',
    city: 'Colombo',
    latitude: 6.9102,
    longitude: 79.8515,
    next_bowser_eta: new Date(Date.now() + 3 * 3600 * 1000).toISOString(),
    bowser_eta_updated_at: new Date().toISOString(),
    distance_km: 1.2,
    fuel_statuses: [
      { id: 'f1', station_id: 'preview-1', fuel_type: 'Petrol 92', is_available: true, queue_level: 'Short (5-15 mins)', is_verified: true, updated_at: new Date().toISOString() },
      { id: 'f2', station_id: 'preview-1', fuel_type: 'Petrol 95', is_available: true, queue_level: 'No Queue', is_verified: true, updated_at: new Date().toISOString() },
      { id: 'f3', station_id: 'preview-1', fuel_type: 'Auto Diesel', is_available: true, queue_level: 'Short (5-15 mins)', is_verified: true, updated_at: new Date().toISOString() },
      { id: 'f4', station_id: 'preview-1', fuel_type: 'Super Diesel', is_available: true, queue_level: 'Medium (15-45 mins)', is_verified: true, updated_at: new Date().toISOString() },
      { id: 'f5', station_id: 'preview-1', fuel_type: 'Kerosene', is_available: false, queue_level: 'No Queue', is_verified: true, updated_at: new Date().toISOString() },
    ],
  },
  {
    id: 'preview-2',
    name: 'CEYPETCO Malabe Filling Station',
    company: 'CEYPETCO',
    address: 'New Kandy Road, Malabe',
    city: 'Malabe',
    latitude: 6.9061,
    longitude: 79.9612,
    next_bowser_eta: new Date(Date.now() + 5 * 3600 * 1000).toISOString(),
    bowser_eta_updated_at: new Date().toISOString(),
    distance_km: 2.8,
    fuel_statuses: [
      { id: 'f6', station_id: 'preview-2', fuel_type: 'Petrol 92', is_available: true, queue_level: 'Medium (15-45 mins)', is_verified: false, updated_at: new Date(Date.now() - 2 * 60000).toISOString() },
      { id: 'f7', station_id: 'preview-2', fuel_type: 'Petrol 95', is_available: false, queue_level: 'No Queue', is_verified: false, updated_at: new Date(Date.now() - 2 * 60000).toISOString() },
      { id: 'f8', station_id: 'preview-2', fuel_type: 'Auto Diesel', is_available: true, queue_level: 'Medium (15-45 mins)', is_verified: false, updated_at: new Date(Date.now() - 2 * 60000).toISOString() },
      { id: 'f9', station_id: 'preview-2', fuel_type: 'Super Diesel', is_available: false, queue_level: 'No Queue', is_verified: false, updated_at: new Date(Date.now() - 2 * 60000).toISOString() },
      { id: 'f10', station_id: 'preview-2', fuel_type: 'Kerosene', is_available: false, queue_level: 'No Queue', is_verified: false, updated_at: new Date(Date.now() - 2 * 60000).toISOString() },
    ],
  },
  {
    id: 'preview-3',
    name: 'RM Parks (Shell) Rajagiriya',
    company: 'RM Parks (Shell)',
    address: 'Sri Jayawardenepura Mawatha, Rajagiriya',
    city: 'Rajagiriya',
    latitude: 6.9096,
    longitude: 79.8955,
    next_bowser_eta: new Date(Date.now() + 2 * 3600 * 1000).toISOString(),
    bowser_eta_updated_at: new Date().toISOString(),
    distance_km: 3.6,
    fuel_statuses: [
      { id: 'f11', station_id: 'preview-3', fuel_type: 'Petrol 92', is_available: false, queue_level: 'No Queue', is_verified: false, updated_at: new Date(Date.now() - 3 * 60000).toISOString() },
      { id: 'f12', station_id: 'preview-3', fuel_type: 'Petrol 95', is_available: false, queue_level: 'No Queue', is_verified: false, updated_at: new Date(Date.now() - 3 * 60000).toISOString() },
      { id: 'f13', station_id: 'preview-3', fuel_type: 'Auto Diesel', is_available: false, queue_level: 'No Queue', is_verified: false, updated_at: new Date(Date.now() - 3 * 60000).toISOString() },
      { id: 'f14', station_id: 'preview-3', fuel_type: 'Super Diesel', is_available: false, queue_level: 'No Queue', is_verified: false, updated_at: new Date(Date.now() - 3 * 60000).toISOString() },
      { id: 'f15', station_id: 'preview-3', fuel_type: 'Kerosene', is_available: false, queue_level: 'No Queue', is_verified: false, updated_at: new Date(Date.now() - 3 * 60000).toISOString() },
    ],
  },
  {
    id: 'preview-4',
    name: 'Sinopec Battaramulla Fuel Mart',
    company: 'Sinopec',
    address: 'Pannipitiya Road, Battaramulla',
    city: 'Battaramulla',
    latitude: 6.898,
    longitude: 79.9181,
    next_bowser_eta: null,
    bowser_eta_updated_at: null,
    distance_km: 5.1,
    fuel_statuses: [
      { id: 'f16', station_id: 'preview-4', fuel_type: 'Petrol 92', is_available: true, queue_level: 'Long (45+ mins)', is_verified: false, updated_at: new Date(Date.now() - 5 * 60000).toISOString() },
      { id: 'f17', station_id: 'preview-4', fuel_type: 'Petrol 95', is_available: false, queue_level: 'No Queue', is_verified: false, updated_at: new Date(Date.now() - 5 * 60000).toISOString() },
      { id: 'f18', station_id: 'preview-4', fuel_type: 'Auto Diesel', is_available: true, queue_level: 'Long (45+ mins)', is_verified: false, updated_at: new Date(Date.now() - 5 * 60000).toISOString() },
      { id: 'f19', station_id: 'preview-4', fuel_type: 'Super Diesel', is_available: false, queue_level: 'No Queue', is_verified: false, updated_at: new Date(Date.now() - 5 * 60000).toISOString() },
      { id: 'f20', station_id: 'preview-4', fuel_type: 'Kerosene', is_available: false, queue_level: 'No Queue', is_verified: false, updated_at: new Date(Date.now() - 5 * 60000).toISOString() },
    ],
  },
  {
    id: 'preview-5',
    name: 'CEYPETCO Peradeniya Road, Kandy',
    company: 'CEYPETCO',
    address: 'Peradeniya Road, Kandy',
    city: 'Kandy',
    latitude: 7.2836,
    longitude: 80.6256,
    next_bowser_eta: new Date(Date.now() + 4 * 3600 * 1000).toISOString(),
    bowser_eta_updated_at: new Date().toISOString(),
    distance_km: 112.4,
    fuel_statuses: [
      { id: 'f21', station_id: 'preview-5', fuel_type: 'Petrol 92', is_available: true, queue_level: 'Short (5-15 mins)', is_verified: true, updated_at: new Date().toISOString() },
      { id: 'f22', station_id: 'preview-5', fuel_type: 'Auto Diesel', is_available: true, queue_level: 'No Queue', is_verified: true, updated_at: new Date().toISOString() },
    ],
  },
  {
    id: 'preview-6',
    name: 'LIOC Galle Fort Junction',
    company: 'LIOC',
    address: 'Wakwella Road, Galle',
    city: 'Galle',
    latitude: 6.0402,
    longitude: 80.217,
    next_bowser_eta: new Date(Date.now() + 6 * 3600 * 1000).toISOString(),
    bowser_eta_updated_at: new Date().toISOString(),
    distance_km: 118.6,
    fuel_statuses: [
      { id: 'f23', station_id: 'preview-6', fuel_type: 'Petrol 92', is_available: true, queue_level: 'Medium (15-45 mins)', is_verified: true, updated_at: new Date().toISOString() },
      { id: 'f24', station_id: 'preview-6', fuel_type: 'Petrol 95', is_available: true, queue_level: 'Short (5-15 mins)', is_verified: true, updated_at: new Date().toISOString() },
    ],
  },
  {
    id: 'preview-7',
    name: 'Sinopec Kurunegala Town Shed',
    company: 'Sinopec',
    address: 'Colombo Road, Kurunegala',
    city: 'Kurunegala',
    latitude: 7.4863,
    longitude: 80.3623,
    next_bowser_eta: null,
    bowser_eta_updated_at: null,
    distance_km: 94.2,
    fuel_statuses: [
      { id: 'f25', station_id: 'preview-7', fuel_type: 'Petrol 92', is_available: true, queue_level: 'No Queue', is_verified: false, updated_at: new Date().toISOString() },
    ],
  },
  {
    id: 'preview-8',
    name: 'CEYPETCO Jaffna Central',
    company: 'CEYPETCO',
    address: 'Hospital Road, Jaffna',
    city: 'Jaffna',
    latitude: 9.6615,
    longitude: 80.0255,
    next_bowser_eta: new Date(Date.now() + 7 * 3600 * 1000).toISOString(),
    bowser_eta_updated_at: new Date().toISOString(),
    distance_km: 396.0,
    fuel_statuses: [
      { id: 'f26', station_id: 'preview-8', fuel_type: 'Petrol 92', is_available: true, queue_level: 'Short (5-15 mins)', is_verified: true, updated_at: new Date().toISOString() },
      { id: 'f27', station_id: 'preview-8', fuel_type: 'Auto Diesel', is_available: true, queue_level: 'Medium (15-45 mins)', is_verified: true, updated_at: new Date().toISOString() },
    ],
  },
];

export function useNearbyStations(
  coords: Coordinates,
  maxDistanceKm: number = 25
) {
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStations = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setStations(PREVIEW_STATIONS);
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const { data, error: rpcError } = await supabase.rpc(
        'get_nearby_stations',
        {
          user_lat: coords.latitude,
          user_lng: coords.longitude,
          max_distance_km: maxDistanceKm,
        }
      );

      if (rpcError) {
        setError(rpcError.message);
        return;
      }

      setStations((data as Station[]) ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load stations');
    } finally {
      setLoading(false);
    }
  }, [coords.latitude, coords.longitude, maxDistanceKm]);

  useEffect(() => {
    fetchStations();
  }, [fetchStations]);

  // Subscribe to Supabase Realtime updates on fuel_status & stations
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const channelName = `shedlk-live-updates-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 7)}`;

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'fuel_status' },
        () => {
          fetchStations();
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'stations' },
        () => {
          fetchStations();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchStations]);

  return { stations, loading, error, refetch: fetchStations };
}
