export type UserRole = 'user' | 'shed_manager';

export type FuelCompany =
  | 'CEYPETCO'
  | 'LIOC'
  | 'Sinopec'
  | 'RM Parks (Shell)';

export type FuelType =
  | 'Petrol 92'
  | 'Petrol 95'
  | 'Auto Diesel'
  | 'Super Diesel'
  | 'Kerosene';

export type QueueLevel =
  | 'No Queue'
  | 'Short (5-15 mins)'
  | 'Medium (15-45 mins)'
  | 'Long (45+ mins)';

export interface Profile {
  id: string;
  full_name: string | null;
  role: UserRole;
  assigned_station_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface FuelStatus {
  id: string;
  station_id: string;
  fuel_type: FuelType;
  is_available: boolean;
  queue_level: QueueLevel;
  is_verified: boolean;
  updated_by?: string | null;
  updated_at: string;
}

export interface Station {
  id: string;
  name: string;
  company: FuelCompany;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  next_bowser_eta: string | null;
  bowser_eta_updated_at: string | null;
  distance_km: number;
  fuel_statuses: FuelStatus[];
}

export interface ReportInsert {
  station_id: string;
  fuel_type: FuelType;
  is_available: boolean;
  queue_level: QueueLevel;
  user_lat: number;
  user_lng: number;
}
