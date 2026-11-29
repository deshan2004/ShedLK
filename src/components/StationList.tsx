import React from 'react';
import { FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { ArrowUpDown, Clock, Users } from 'lucide-react-native';
import {
  COMPANY_BADGE_COLORS,
  getStationMarkerColor,
} from '@/src/constants/fuel';
import type { FuelStatus, FuelType, Station } from '@/src/types/database';

interface StationListProps {
  stations: Station[];
  selectedFuel: FuelType | null;
  refreshing: boolean;
  onRefresh: () => void;
  onSelectStation: (station: Station) => void;
}

const COMPACT_FUELS: { type: FuelType; short: string }[] = [
  { type: 'Petrol 92', short: '92' },
  { type: 'Petrol 95', short: '95' },
  { type: 'Auto Diesel', short: 'D' },
  { type: 'Super Diesel', short: 'S' },
];

function formatRelativeTime(isoDate?: string | null): string {
  if (!isoDate) return 'No updates yet';
  const diffMins = Math.max(
    0,
    Math.floor((Date.now() - new Date(isoDate).getTime()) / 60000)
  );
  if (diffMins < 1) return 'Updated just now';
  if (diffMins < 60) return `Updated ${diffMins} mins ago`;
  const diffHrs = Math.floor(diffMins / 60);
  return `Updated ${diffHrs}h ago`;
}

function getDotColor(status?: FuelStatus): string {
  if (!status || !status.is_available) return '#DC2626';
  if (
    status.queue_level === 'No Queue' ||
    status.queue_level === 'Short (5-15 mins)'
  ) {
    return '#16A34A';
  }
  return '#EAB308';
}

export function StationList({
  stations,
  selectedFuel,
  refreshing,
  onRefresh,
  onSelectStation,
}: StationListProps) {
  return (
    <View className="flex-1 bg-slate-100">
      {/* Sub-header */}
      <View className="flex-row items-center justify-between px-4 py-2.5 bg-slate-100">
        <View className="flex-row items-center gap-1.5">
          <ArrowUpDown size={14} color="#0A1D37" />
          <Text className="text-xs font-bold text-[#0A1D37]">
            Nearest first
          </Text>
        </View>
        <Text className="text-xs text-slate-500">Sorted by distance</Text>
      </View>

      <FlatList
        data={stations}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 24, gap: 10 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View className="items-center justify-center py-16">
            <Text className="text-slate-500 font-semibold text-sm">
              No stations match your filters nearby.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const markerState = getStationMarkerColor(
            item.fuel_statuses,
            selectedFuel
          );
          const companyStyle = COMPANY_BADGE_COLORS[item.company];
          const primaryAvailable = item.fuel_statuses.find((fs) => fs.is_available);
          const queueText =
            markerState === 'red'
              ? 'Out of stock'
              : primaryAvailable?.queue_level ?? 'No Queue';

          const badgeBg =
            markerState === 'green'
              ? 'bg-green-600'
              : markerState === 'yellow'
              ? 'bg-amber-400'
              : 'bg-red-600';
          const badgeText =
            markerState === 'yellow' ? 'text-[#0A1D37]' : 'text-white';

          const latestUpdate = item.fuel_statuses
            .map((fs) => fs.updated_at)
            .sort()
            .pop();

          const companyShort =
            item.company === 'RM Parks (Shell)'
              ? 'SHELL'
              : item.company === 'CEYPETCO'
              ? 'CPC'
              : item.company.toUpperCase().slice(0, 4);

          return (
            <Pressable
              onPress={() => onSelectStation(item)}
              className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-sm flex-row items-center justify-between active:bg-slate-50"
            >
              {/* Left: Circular Company Badge + Info */}
              <View className="flex-row items-center flex-1 mr-2">
                <View
                  style={{ backgroundColor: companyStyle.bg }}
                  className="w-11 h-11 rounded-full items-center justify-center mr-3"
                >
                  <Text
                    style={{ color: companyStyle.text }}
                    className="text-[10px] font-extrabold"
                  >
                    {companyShort}
                  </Text>
                </View>

                <View className="flex-1">
                  <Text
                    numberOfLines={1}
                    className="text-sm font-bold text-[#0A1D37]"
                  >
                    {item.name}
                  </Text>
                  <Text
                    numberOfLines={1}
                    className="text-xs text-slate-500 mt-0.5"
                  >
                    {item.address}
                  </Text>

                  {/* Compact Fuel Status Dots */}
                  <View className="flex-row items-center gap-2.5 mt-2">
                    {COMPACT_FUELS.map((f) => {
                      const status = item.fuel_statuses.find(
                        (fs) => fs.fuel_type === f.type
                      );
                      return (
                        <View
                          key={f.type}
                          className="flex-row items-center gap-1"
                        >
                          <View
                            style={{ backgroundColor: getDotColor(status) }}
                            className="w-2 h-2 rounded-full"
                          />
                          <Text className="text-[11px] font-semibold text-slate-700">
                            {f.short}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                </View>
              </View>

              {/* Right: Distance + Queue Badge + Time */}
              <View className="items-end gap-1.5">
                <Text className="text-sm font-extrabold text-[#0A1D37]">
                  {item.distance_km.toFixed(1)} km
                </Text>

                <View
                  className={`${badgeBg} px-2.5 py-1 rounded-full flex-row items-center gap-1`}
                >
                  <Users
                    size={10}
                    color={markerState === 'yellow' ? '#0A1D37' : '#FFFFFF'}
                  />
                  <Text className={`${badgeText} text-[10px] font-bold`}>
                    {queueText}
                  </Text>
                </View>

                <View className="flex-row items-center gap-1">
                  <Text className="text-[10px] text-slate-400">
                    {formatRelativeTime(latestUpdate)}
                  </Text>
                  <Clock size={10} color="#94A3B8" />
                </View>
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );
}
