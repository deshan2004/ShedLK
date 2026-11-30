import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  Text,
  View,
} from 'react-native';
import MapView, { Marker, Region, UrlTile } from 'react-native-maps';
import * as Location from 'expo-location';
import { CheckCircle2, Fuel, MapPin, Search } from 'lucide-react-native';

interface StationLocationPickerProps {
  cityQuery: string;
  latitude: number | null;
  longitude: number | null;
  onSelectLocation: (lat: number, lng: number) => void;
}

const DEFAULT_SRI_LANKA_REGION: Region = {
  latitude: 6.9271,
  longitude: 79.8612,
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
};

export function StationLocationPicker({
  cityQuery,
  latitude,
  longitude,
  onSelectLocation,
}: StationLocationPickerProps) {
  const mapRef = useRef<MapView | null>(null);
  const [searching, setSearching] = useState(false);

  const handleFindArea = async () => {
    const query = cityQuery.trim();
    if (!query) {
      Alert.alert(
        'Enter City First',
        'Please type your station city or area above, then tap Find on Map.'
      );
      return;
    }

    setSearching(true);
    try {
      let targetLat: number | null = null;
      let targetLng: number | null = null;

      // Primary: OpenStreetMap Nominatim geocoder (scoped to Sri Lanka)
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&countrycodes=lk&limit=1&q=${encodeURIComponent(
            query
          )}`,
          { headers: { 'User-Agent': 'ShedLK/1.0' } }
        );
        const json = (await res.json()) as Array<{ lat: string; lon: string }>;
        if (json.length > 0) {
          targetLat = parseFloat(json[0].lat);
          targetLng = parseFloat(json[0].lon);
        }
      } catch {
        // Fallback to native geocoder below
      }

      if (targetLat === null || targetLng === null) {
        const results = await Location.geocodeAsync(`${query}, Sri Lanka`);
        if (results.length > 0) {
          targetLat = results[0].latitude;
          targetLng = results[0].longitude;
        }
      }

      if (targetLat === null || targetLng === null) {
        Alert.alert(
          'Location Not Found',
          `Could not find "${query}". You can still pan and tap directly on the map.`
        );
        return;
      }

      const nextRegion: Region = {
        latitude: targetLat,
        longitude: targetLng,
        latitudeDelta: 0.025,
        longitudeDelta: 0.025,
      };
      mapRef.current?.animateToRegion(nextRegion, 600);
    } catch {
      Alert.alert(
        'Search Unavailable',
        'Pan and tap directly on the map to pin your exact station location.'
      );
    } finally {
      setSearching(false);
    }
  };

  return (
    <View className="mt-3.5">
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-[#0A1D37] font-semibold text-xs">
          Pin Exact Station Location on Map
        </Text>
        <Pressable
          onPress={handleFindArea}
          disabled={searching}
          className="bg-[#0A1D37] px-3 py-1.5 rounded-lg flex-row items-center gap-1.5"
        >
          {searching ? (
            <ActivityIndicator size="small" color="#F59E0B" />
          ) : (
            <Search size={12} color="#F59E0B" />
          )}
          <Text className="text-white text-[11px] font-bold">
            Find Area
          </Text>
        </Pressable>
      </View>

      <View className="h-52 rounded-2xl overflow-hidden border border-slate-300 relative">
        <MapView
          ref={mapRef}
          mapType="none"
          style={{ flex: 1 }}
          initialRegion={
            latitude !== null && longitude !== null
              ? {
                  latitude,
                  longitude,
                  latitudeDelta: 0.02,
                  longitudeDelta: 0.02,
                }
              : DEFAULT_SRI_LANKA_REGION
          }
          onPress={(e) => {
            const { latitude: lat, longitude: lng } = e.nativeEvent.coordinate;
            onSelectLocation(lat, lng);
          }}
        >
          <UrlTile
            urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            maximumZ={19}
            flipY={false}
          />
          {latitude !== null && longitude !== null ? (
            <Marker
              coordinate={{ latitude, longitude }}
              draggable
              onDragEnd={(e) => {
                const { latitude: lat, longitude: lng } =
                  e.nativeEvent.coordinate;
                onSelectLocation(lat, lng);
              }}
            >
              <View className="items-center">
                <View className="w-9 h-9 rounded-full bg-amber-500 items-center justify-center border-2 border-white shadow-md">
                  <Fuel size={16} color="#0A1D37" strokeWidth={2.5} />
                </View>
                <View className="w-0 h-0 border-l-[6px] border-r-[6px] border-t-[8px] border-l-transparent border-r-transparent border-t-amber-500 -mt-0.5" />
              </View>
            </Marker>
          ) : null}
        </MapView>

        <View className="absolute top-2 left-2 right-2 bg-white/95 rounded-lg px-2.5 py-1.5 border border-slate-200 flex-row items-center gap-1.5">
          <MapPin size={13} color="#F59E0B" />
          <Text className="text-[10px] font-semibold text-[#0A1D37] flex-1">
            Tap on the map (or drag pin) to mark your exact fuel station
          </Text>
        </View>
      </View>

      {latitude !== null && longitude !== null ? (
        <View className="flex-row items-center gap-1.5 mt-2 bg-green-50 border border-green-200 rounded-lg px-2.5 py-1.5">
          <CheckCircle2 size={14} color="#16A34A" />
          <Text className="text-[11px] font-bold text-green-700">
            Pinned: {latitude.toFixed(5)}, {longitude.toFixed(5)}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
