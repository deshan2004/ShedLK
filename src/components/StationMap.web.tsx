import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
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

export function StationMap({
  stations,
  selectedFuel,
  onSelectStation,
  onSwitchToList,
  onRecenter,
}: StationMapProps) {
  return (
    <View className="flex-1 bg-slate-100 relative">
      {/* Top Map | List Toggle */}
      <View className="flex-row items-center justify-between px-4 pt-3 pb-2">
        <View className="flex-row bg-white rounded-full p-1 shadow-sm border border-slate-200">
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

        <Pressable
          onPress={onRecenter}
          className="w-10 h-10 rounded-full bg-white items-center justify-center shadow-sm border border-slate-200"
        >
          <Crosshair size={18} color="#0A1D37" />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ padding: 14, gap: 10 }}>
        <View className="bg-white rounded-2xl p-4 border border-slate-200">
          <Text className="text-sm font-extrabold text-[#0A1D37]">
            Interactive Map (Mobile) — Web Station Overview
          </Text>
          <Text className="text-xs text-slate-500 mt-1">
            Tap any station below to view live fuel availability, queue status,
            or open directions.
          </Text>
        </View>

        <View className="flex-row flex-wrap gap-3">
          {stations.map((station) => {
            const state = getStationMarkerColor(
              station.fuel_statuses,
              selectedFuel
            );
            const color = MARKER_HEX[state];
            return (
              <Pressable
                key={station.id}
                onPress={() => onSelectStation(station)}
                className="min-w-[240px] flex-1 bg-white rounded-2xl p-3.5 border border-slate-200 flex-row items-center gap-3"
              >
                <View
                  style={{ backgroundColor: color }}
                  className="w-10 h-10 rounded-full items-center justify-center"
                >
                  <Fuel size={18} color="#FFFFFF" />
                </View>
                <View className="flex-1">
                  <Text className="text-xs font-extrabold text-[#0A1D37]">
                    {station.name}
                  </Text>
                  <Text className="text-[11px] text-slate-500">
                    {station.city} • {station.distance_km.toFixed(1)} km
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
