# ShedLK — Real-Time Fuel Availability & Queue Tracker (Sri Lanka)

**ShedLK** is a mobile application built with **React Native (Expo + TypeScript)** and **Supabase (PostgreSQL + PostGIS + Realtime)** to help drivers in Sri Lanka find available fuel, check live queue lengths, and view upcoming bowser arrival times.

## Key Features

- **Live Interactive Map & Distance-Sorted List:**
  - Uses `expo-location` and a PostGIS RPC (`get_nearby_stations`) to fetch nearby fuel stations sorted by exact distance (`km`).
  - Color-coded markers: **Green** (Available, no/short queue), **Yellow** (Available, medium/long queue), **Red** (Out of stock).
  - Filter by **Fuel Type** (`Petrol 92`, `Petrol 95`, `Auto Diesel`, `Super Diesel`, `Kerosene`) and **Company** (`CEYPETCO`, `LIOC`, `Sinopec`, `RM Parks (Shell)`).
- **Station Details & Navigation:**
  - Bottom sheet displaying live stock per fuel type, queue status, last updated timestamp, **Next Bowser ETA**, and one-tap Google Maps navigation.
- **Anti-Fake Community Reporting (100m Geofencing):**
  - Verifies the user's GPS coordinates are within **100 meters** of the station using the Haversine formula on the client and PostGIS `ST_Distance` on the backend before accepting updates.
- **Verified Shed Manager Role:**
  - Assigned `shed_manager` accounts can publish official stock updates (`Verified by ShedLK` badge) and update the **Next Bowser ETA**.
- **Real-Time Sync:**
  - Subscribes to Supabase Realtime (`postgres_changes`) on `fuel_status` and `stations` so updates appear live without refreshing.

## Tech Stack

- **Frontend:** React Native, Expo (SDK 58), Expo Router, TypeScript, NativeWind (Tailwind CSS)
- **Maps & Location:** `react-native-maps`, `expo-location`
- **UI Components:** `@gorhom/bottom-sheet`, `lucide-react-native`, `@react-native-community/datetimepicker`
- **Backend:** Supabase (`@supabase/supabase-js` + `expo-sqlite` localStorage), PostgreSQL + PostGIS, Row Level Security (RLS), Realtime

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Supabase

1. Create a new project in [Supabase](https://supabase.com).
2. Open **SQL Editor** and run [`supabase/schema.sql`](./supabase/schema.sql) to set up PostGIS, tables, RLS policies, triggers, RPCs, Realtime, and 5 sample Sri Lankan stations.
3. Copy `.env.example` to `.env` and add your project credentials:

```bash
cp .env.example .env
```

```env
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

### 3. Run the App

```bash
npx expo start
```

- Press `i` for iOS Simulator
- Press `a` for Android Emulator
- Or scan the QR code with **Expo Go**

If you encounter a network timeout (`ETIMEDOUT`) on startup, run:

```bash
npx expo start --offline
```
