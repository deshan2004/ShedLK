import React from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { ArrowUpDown, Bookmark, Clock, Navigation, Users } from 'lucide-react-native';
import {
  COMPANY_BADGE_COLORS,
  getStationMarkerColor,
} from '@/src/constants/fuel';
import {
  SRI_LANKA_FUEL_PRICES,
  usePreferences,
} from '@/src/context/PreferencesContext';
import { openStationNavigation } from '@/src/utils/geo';
import type { FuelStatus, FuelType, Station } from '@/src/types/database';

interface StationListProps {
  stations: Station[];
  userLocation?: { latitude: number; longitude: number };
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
  userLocation,
  selectedFuel,
  refreshing,
  onRefresh,
  onSelectStation,
}: StationListProps) {
  const { isFavorite, toggleFavorite, t } = usePreferences();

  return (
    <View className="flex-1 bg-slate-100">
      {/* Today's Sri Lanka Fuel Prices Strip */}
      <View className="bg-amber-50 border-b border-amber-200 py-2">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 14,
            gap: 10,
            alignItems: 'center',
          }}
        >
          <Text className="text-[11px] font-extrabold text-[#0A1D37]">
            {t('todaysPrices')}:
          </Text>
          {SRI_LANKA_FUEL_PRICES.map((fp) => (
            <View
              key={fp.label}
              className="bg-white border border-amber-200 rounded-full px-2.5 py-0.5 flex-row items-center gap-1"
            >
              <Text className="text-[10px] font-bold text-slate-500">
                {fp.label}
              </Text>
              <Text className="text-[10px] font-extrabold text-[#0A1D37]">
                {fp.price}
              </Text>
            </View>
          ))}
        </ScrollView>
      </View>

      {/* Sub-header */}
      <View className="flex-row items-center justify-between px-4 py-2.5 bg-slate-100">
        <View className="flex-row items-center gap-1.5">
          <ArrowUpDown size={14} color="#0A1D37" />
          <Text className="text-xs font-bold text-[#0A1D37]">
            {t('nearestFirst')}
          </Text>
        </View>
        <Text className="text-xs text-slate-500">
          {t('sortedByDistance')}
        </Text>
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

              {/* Right: Distance + Bookmark + Navigate + Queue Badge + Time */}
              <View className="items-end gap-1.5">
                <View className="flex-row items-center gap-1.5">
                  <Text className="text-sm font-extrabold text-[#0A1D37]">
                    {item.distance_km.toFixed(1)} km
                  </Text>
                  <Pressable
                    onPress={() => toggleFavorite(item.id)}
                    hitSlop={8}
                    className="w-7 h-7 rounded-full bg-slate-100 items-center justify-center"
                  >
                    <Bookmark
                      size={12}
                      color={isFavorite(item.id) ? '#D97706' : '#64748B'}
                      fill={isFavorite(item.id) ? '#F59E0B' : 'transparent'}
                    />
                  </Pressable>
                  <Pressable
                    onPress={() =>
                      openStationNavigation(
                        item.latitude,
                        item.longitude,
                        userLocation
                      )
                    }
                    hitSlop={8}
                    className="w-7 h-7 rounded-full bg-[#0A1D37] items-center justify-center"
                  >
                    <Navigation size={12} color="#FFFFFF" />
                  </Pressable>
                </View>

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
