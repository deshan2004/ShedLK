-- ============================================================================
-- ShedLK: Supabase PostgreSQL + PostGIS Schema
-- ============================================================================

-- 1. Enable Extensions
CREATE EXTENSION IF NOT EXISTS postgis;

-- ============================================================================
-- 2. Tables
-- ============================================================================

-- Stations table
CREATE TABLE public.stations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  company TEXT NOT NULL CHECK (company IN ('CEYPETCO', 'LIOC', 'Sinopec', 'RM Parks (Shell)')),
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  location GEOGRAPHY(POINT, 4326) GENERATED ALWAYS AS (
    ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)::geography
  ) STORED,
  next_bowser_eta TIMESTAMPTZ,
  bowser_eta_updated_by UUID REFERENCES auth.users(id),
  bowser_eta_updated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX stations_location_gix ON public.stations USING GIST (location);

-- Profiles table (linked to auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'shed_manager')),
  assigned_station_id UUID REFERENCES public.stations(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Fuel Status table (live state per station + fuel type)
CREATE TABLE public.fuel_status (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  station_id UUID NOT NULL REFERENCES public.stations(id) ON DELETE CASCADE,
  fuel_type TEXT NOT NULL CHECK (
    fuel_type IN ('Petrol 92', 'Petrol 95', 'Auto Diesel', 'Super Diesel', 'Kerosene')
  ),
  is_available BOOLEAN NOT NULL DEFAULT FALSE,
  queue_level TEXT NOT NULL DEFAULT 'No Queue' CHECK (
    queue_level IN ('No Queue', 'Short (5-15 mins)', 'Medium (15-45 mins)', 'Long (45+ mins)')
  ),
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  updated_by UUID REFERENCES auth.users(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (station_id, fuel_type)
);

CREATE INDEX fuel_status_station_idx ON public.fuel_status(station_id);

-- Community Reports table (audit log + geofenced submissions)
CREATE TABLE public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  station_id UUID NOT NULL REFERENCES public.stations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid(),
  fuel_type TEXT NOT NULL CHECK (
    fuel_type IN ('Petrol 92', 'Petrol 95', 'Auto Diesel', 'Super Diesel', 'Kerosene')
  ),
  is_available BOOLEAN NOT NULL,
  queue_level TEXT NOT NULL CHECK (
    queue_level IN ('No Queue', 'Short (5-15 mins)', 'Medium (15-45 mins)', 'Long (45+ mins)')
  ),
  user_lat DOUBLE PRECISION NOT NULL,
  user_lng DOUBLE PRECISION NOT NULL,
  distance_meters DOUBLE PRECISION,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 3. Triggers & Functions
-- ============================================================================

-- Auto-create profile on new user signup (always defaults to 'user')
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    'user'
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Enforce 100m geofence on backend before inserting a community report
CREATE OR REPLACE FUNCTION public.validate_report_geofence()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  station_geog GEOGRAPHY;
  user_geog GEOGRAPHY;
  dist_m DOUBLE PRECISION;
BEGIN
  SELECT location INTO station_geog
  FROM public.stations
  WHERE id = NEW.station_id;

  IF station_geog IS NULL THEN
    RAISE EXCEPTION 'Station not found.';
  END IF;

  user_geog := ST_SetSRID(ST_MakePoint(NEW.user_lng, NEW.user_lat), 4326)::geography;
  dist_m := ST_Distance(station_geog, user_geog);

  IF dist_m > 100.0 THEN
    RAISE EXCEPTION 'Geofence check failed: You are %.0f meters away. Must be within 100 meters of the station.', dist_m;
  END IF;

  NEW.distance_meters := ROUND(dist_m::numeric, 2);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS before_report_insert_geofence ON public.reports;
CREATE TRIGGER before_report_insert_geofence
  BEFORE INSERT ON public.reports
  FOR EACH ROW EXECUTE FUNCTION public.validate_report_geofence();

-- Sync community report into fuel_status (unverified community update)
CREATE OR REPLACE FUNCTION public.sync_report_to_fuel_status()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.fuel_status (
    station_id, fuel_type, is_available, queue_level, is_verified, updated_by, updated_at
  )
  VALUES (
    NEW.station_id, NEW.fuel_type, NEW.is_available, NEW.queue_level, FALSE, NEW.user_id, NOW()
  )
  ON CONFLICT (station_id, fuel_type)
  DO UPDATE SET
    is_available = EXCLUDED.is_available,
    queue_level  = EXCLUDED.queue_level,
    is_verified  = FALSE,
    updated_by   = EXCLUDED.updated_by,
    updated_at   = NOW();

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS after_report_insert_sync ON public.reports;
CREATE TRIGGER after_report_insert_sync
  AFTER INSERT ON public.reports
  FOR EACH ROW EXECUTE FUNCTION public.sync_report_to_fuel_status();

-- ============================================================================
-- 4. PostGIS RPC: get_nearby_stations
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_nearby_stations(
  user_lat DOUBLE PRECISION,
  user_lng DOUBLE PRECISION,
  max_distance_km DOUBLE PRECISION DEFAULT 25.0
)
RETURNS TABLE (
  id UUID,
  name TEXT,
  company TEXT,
  address TEXT,
  city TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  next_bowser_eta TIMESTAMPTZ,
  bowser_eta_updated_at TIMESTAMPTZ,
  distance_km DOUBLE PRECISION,
  fuel_statuses JSONB
)
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
  WITH user_loc AS (
    SELECT ST_SetSRID(ST_MakePoint(user_lng, user_lat), 4326)::geography AS geog
  )
  SELECT
    s.id,
    s.name,
    s.company,
    s.address,
    s.city,
    s.latitude,
    s.longitude,
    s.next_bowser_eta,
    s.bowser_eta_updated_at,
    ROUND((ST_Distance(s.location, ul.geog) / 1000.0)::numeric, 2)::DOUBLE PRECISION AS distance_km,
    COALESCE(
      (
        SELECT jsonb_agg(
          jsonb_build_object(
            'id', fs.id,
            'station_id', fs.station_id,
            'fuel_type', fs.fuel_type,
            'is_available', fs.is_available,
            'queue_level', fs.queue_level,
            'is_verified', fs.is_verified,
            'updated_at', fs.updated_at
          )
          ORDER BY fs.fuel_type
        )
        FROM public.fuel_status fs
        WHERE fs.station_id = s.id
      ),
      '[]'::jsonb
    ) AS fuel_statuses
  FROM public.stations s
  CROSS JOIN user_loc ul
  WHERE ST_DWithin(s.location, ul.geog, max_distance_km * 1000.0)
  ORDER BY distance_km ASC;
$$;

-- ============================================================================
-- 5. Row Level Security (RLS)
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fuel_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can read their own profile; update only full_name (role/station locked)
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own full_name"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND role = (SELECT role FROM public.profiles WHERE id = auth.uid())
    AND assigned_station_id IS NOT DISTINCT FROM (SELECT assigned_station_id FROM public.profiles WHERE id = auth.uid())
  );

-- Stations: Public read; only assigned shed_manager can update bowser ETA
CREATE POLICY "Stations are publicly readable"
  ON public.stations FOR SELECT
  USING (true);

CREATE POLICY "Assigned shed managers can update their station"
  ON public.stations FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role = 'shed_manager'
        AND p.assigned_station_id = stations.id
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role = 'shed_manager'
        AND p.assigned_station_id = stations.id
    )
  );

-- Fuel Status: Public read; only assigned shed_manager can directly insert/update official status
CREATE POLICY "Fuel status is publicly readable"
  ON public.fuel_status FOR SELECT
  USING (true);

CREATE POLICY "Assigned shed managers can insert official fuel status"
  ON public.fuel_status FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role = 'shed_manager'
        AND p.assigned_station_id = fuel_status.station_id
    )
  );

CREATE POLICY "Assigned shed managers can update official fuel status"
  ON public.fuel_status FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role = 'shed_manager'
        AND p.assigned_station_id = fuel_status.station_id
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role = 'shed_manager'
        AND p.assigned_station_id = fuel_status.station_id
    )
  );

-- Reports: Public read; authenticated users can insert their own reports
CREATE POLICY "Reports are publicly readable"
  ON public.reports FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can submit reports"
  ON public.reports FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- 6. Enable Supabase Realtime
-- ============================================================================

ALTER PUBLICATION supabase_realtime ADD TABLE public.fuel_status;
ALTER PUBLICATION supabase_realtime ADD TABLE public.stations;

-- ============================================================================
-- 7. Seed Data: 5 Sri Lankan Fuel Stations (Colombo & Malabe)
-- ============================================================================

WITH inserted_stations AS (
  INSERT INTO public.stations (name, company, address, city, latitude, longitude, next_bowser_eta)
  VALUES
    (
      'CEYPETCO Malabe Filling Station',
      'CEYPETCO',
      'New Kandy Road, Malabe',
      'Malabe',
      6.9061,
      79.9612,
      NOW() + INTERVAL '3 hours'
    ),
    (
      'LIOC Kollupitiya Service Station',
      'LIOC',
      'Galle Road, Colombo 03',
      'Colombo',
      6.9102,
      79.8515,
      NOW() + INTERVAL '5 hours'
    ),
    (
      'Sinopec Battaramulla Fuel Mart',
      'Sinopec',
      'Pannipitiya Road, Battaramulla',
      'Battaramulla',
      6.8980,
      79.9181,
      NULL
    ),
    (
      'RM Parks (Shell) Rajagiriya',
      'RM Parks (Shell)',
      'Sri Jayawardenepura Mawatha, Rajagiriya',
      'Rajagiriya',
      6.9096,
      79.8955,
      NOW() + INTERVAL '2 hours'
    ),
    (
      'CEYPETCO Borella Junction Shed',
      'CEYPETCO',
      'Baseline Road, Colombo 08',
      'Colombo',
      6.9147,
      79.8778,
      NOW() + INTERVAL '6 hours'
    )
  RETURNING id, name
)
INSERT INTO public.fuel_status (station_id, fuel_type, is_available, queue_level, is_verified)
SELECT
  s.id,
  ft.fuel_type,
  CASE
    WHEN s.name LIKE '%Malabe%' AND ft.fuel_type IN ('Petrol 92', 'Auto Diesel') THEN TRUE
    WHEN s.name LIKE '%Kollupitiya%' AND ft.fuel_type IN ('Petrol 92', 'Petrol 95', 'Super Diesel') THEN TRUE
    WHEN s.name LIKE '%Battaramulla%' AND ft.fuel_type IN ('Petrol 92', 'Auto Diesel') THEN TRUE
    WHEN s.name LIKE '%Rajagiriya%' THEN FALSE
    WHEN s.name LIKE '%Borella%' AND ft.fuel_type = 'Petrol 92' THEN TRUE
    ELSE FALSE
  END AS is_available,
  CASE
    WHEN s.name LIKE '%Malabe%' THEN 'Short (5-15 mins)'
    WHEN s.name LIKE '%Kollupitiya%' THEN 'No Queue'
    WHEN s.name LIKE '%Battaramulla%' THEN 'Long (45+ mins)'
    WHEN s.name LIKE '%Borella%' THEN 'Medium (15-45 mins)'
    ELSE 'No Queue'
  END AS queue_level,
  CASE
    WHEN s.name LIKE '%Kollupitiya%' THEN TRUE
    ELSE FALSE
  END AS is_verified
FROM inserted_stations s
CROSS JOIN (
  VALUES
    ('Petrol 92'),
    ('Petrol 95'),
    ('Auto Diesel'),
    ('Super Diesel'),
    ('Kerosene')
) AS ft(fuel_type);
