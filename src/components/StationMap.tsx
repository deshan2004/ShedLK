import React, { useEffect, useRef } from 'react';
import { Pressable, Text, View } from 'react-native';
import MapView, { Marker, UrlTile } from 'react-native-maps';
import { Crosshair, Fuel, List, Map as MapIcon } from 'lucide-react-native';
import { getStationMarkerColor, MARKER_HEX } from '@/src/constants/fuel';
import type { FuelType, Station } from '@/src/types/database';
import type { Coordinates } from '@/src/hooks/useLocation';

interface StationMapProps {
  stations: Station[];
  userLocation: Coordinates;
  focusRegion?: Coordinates | null;
  selectedFuel: FuelType | null;
  onSelectStation: (station: Station) => void;
  onSwitchToList: () => void;
  onRecenter: () => Promise<Coordinates>;
}

function LegendPin({ color }: { color: string }) {
  return (
    <View className="items-center">
      <View
        style={{ backgroundColor: color }}
        className="w-5 h-5 rounded-full items-center justify-center"
      >
        <Fuel size={10} color="#FFFFFF" strokeWidth={2.5} />
      </View>
      <View
        style={{ borderTopColor: color }}
        className="w-0 h-0 border-l-[3.5px] border-r-[3.5px] border-t-[5px] border-l-transparent border-r-transparent -mt-0.5"
      />
    </View>
  );
}

export function StationMap({
  stations,
  userLocation,
  focusRegion,
  selectedFuel,
  onSelectStation,
  onSwitchToList,
  onRecenter,
}: StationMapProps) {
  const mapRef = useRef<MapView | null>(null);

  useEffect(() => {
    if (!focusRegion) return;
    mapRef.current?.animateToRegion(
      {
        latitude: focusRegion.latitude,
        longitude: focusRegion.longitude,
        latitudeDelta: 0.06,
        longitudeDelta: 0.06,
      },
      550
    );
  }, [focusRegion]);

  const handleRecenter = async () => {
    const coords = await onRecenter();
    mapRef.current?.animateToRegion(
      {
        latitude: coords.latitude,
        longitude: coords.longitude,
        latitudeDelta: 0.06,
        longitudeDelta: 0.06,
      },
      500
    );
  };

  return (
    <View className="flex-1 relative">
      <MapView
        ref={mapRef}
        mapType="none"
        style={{ flex: 1 }}
        showsUserLocation
        showsMyLocationButton={false}
        initialRegion={{
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
          latitudeDelta: 0.08,
          longitudeDelta: 0.08,
        }}
      >
        <UrlTile
          urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maximumZ={19}
          flipY={false}
        />
        {stations.map((station) => {
          const state = getStationMarkerColor(
            station.fuel_statuses,
            selectedFuel
          );
          const color = MARKER_HEX[state];

          return (
            <Marker
              key={station.id}
              coordinate={{
                latitude: station.latitude,
                longitude: station.longitude,
              }}
              onPress={() => onSelectStation(station)}
            >
              <View className="items-center">
                <View
                  style={{ backgroundColor: color }}
                  className="w-9 h-9 rounded-full items-center justify-center border-2 border-white shadow-md"
                >
                  <Fuel size={16} color="#FFFFFF" strokeWidth={2.5} />
                </View>
                <View
                  style={{ borderTopColor: color }}
                  className="w-0 h-0 border-l-[6px] border-r-[6px] border-t-[8px] border-l-transparent border-r-transparent -mt-0.5"
                />
              </View>
            </Marker>
          );
        })}
      </MapView>

      {/* Floating Map | List Toggle Pill (Top-Left) */}
      <View className="absolute top-3 left-3 flex-row bg-white rounded-full p-1 shadow-md border border-slate-200">
        <View className="bg-[#0A1D37] px-3.5 py-1.5 rounded-full flex-row items-center gap-1.5">
          <MapIcon size={14} color="#FFFFFF" />
          <Text className="text-white text-xs font-bold">Map</Text>
        </View>
        <Pressable
          onPress={onSwitchToList}
          className="px-3.5 py-1.5 rounded-full flex-row items-center gap-1.5"
        >
          <List size={14} color="#0A1D37" />
          <Text className="text-[#0A1D37] text-xs font-bold">List</Text>
        </Pressable>
      </View>

      {/* Floating Legend Card (Bottom-Left) */}
      <View className="absolute bottom-4 left-3 bg-white/95 rounded-2xl p-3 shadow-md border border-slate-200 gap-2 max-w-[195px]">
        <View className="flex-row items-center gap-2.5">
          <LegendPin color="#16A34A" />
          <View>
            <Text className="text-[11px] font-bold text-[#0A1D37]">
              Available
            </Text>
            <Text className="text-[9px] text-slate-500">
              No or short queue
            </Text>
          </View>
        </View>

        <View className="flex-row items-center gap-2.5">
          <LegendPin color="#EAB308" />
          <View>
            <Text className="text-[11px] font-bold text-[#0A1D37]">Queue</Text>
            <Text className="text-[9px] text-slate-500">
              Medium or long queue
            </Text>
          </View>
        </View>

        <View className="flex-row items-center gap-2.5">
          <LegendPin color="#DC2626" />
          <View>
            <Text className="text-[11px] font-bold text-[#0A1D37]">
              Out of stock
            </Text>
            <Text className="text-[9px] text-slate-500">
              Currently unavailable
            </Text>
          </View>
        </View>
      </View>

      {/* Floating Recenter Button (Bottom-Right) */}
      <Pressable
        onPress={handleRecenter}
        className="absolute bottom-4 right-3 w-12 h-12 rounded-full bg-white items-center justify-center shadow-md border border-slate-200 active:bg-slate-100"
      >
        <Crosshair size={22} color="#0A1D37" />
      </Pressable>
    </View>
  );
}
