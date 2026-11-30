export type UserRole = 'user' | 'shed_manager' | 'admin';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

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
  email?: string | null;
  phone?: string | null;
  role: UserRole;
  requested_role?: UserRole | null;
  approval_status?: ApprovalStatus | null;
  manager_request_data?: {
    station_company?: FuelCompany;
    station_name?: string;
    station_city?: string;
    station_latitude?: number;
    station_longitude?: number;
    dealer_registration_id?: string;
    manager_nic?: string;
  } | null;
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
