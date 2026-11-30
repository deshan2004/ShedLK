import React, { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import {
  BadgeCheck,
  Bookmark,
  Clock,
  Fuel,
  MessageSquarePlus,
  Navigation,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react-native';
import { COMPANY_BADGE_COLORS, FUEL_TYPES } from '@/src/constants/fuel';
import { usePreferences } from '@/src/context/PreferencesContext';
import { openStationNavigation } from '@/src/utils/geo';
import type { Station } from '@/src/types/database';

interface StationBottomSheetProps {
  station: Station | null;
  userLocation?: { latitude: number; longitude: number };
  isAssignedManager: boolean;
  onClose: () => void;
  onOpenReport: (station: Station) => void;
  onOpenManager: (station: Station) => void;
}

function formatBowserEta(isoDate: string | null): string {
  if (!isoDate) return 'No bowser ETA scheduled';
  const date = new Date(isoDate);
  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const timeStr = date.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
  const dayStr = isToday
    ? 'Today'
    : date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  return `Next Bowser: ${dayStr} at ${timeStr}`;
}

function formatUpdatedAt(isoDate?: string): string {
  if (!isoDate) return '—';
  return new Date(isoDate).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function StationBottomSheet({
  station,
  userLocation,
  isAssignedManager,
  onClose,
  onOpenReport,
  onOpenManager,
}: StationBottomSheetProps) {
  const { isFavorite, toggleFavorite, t } = usePreferences();
  const snapPoints = useMemo(() => ['55%', '85%'], []);

  if (!station) return null;

  const saved = isFavorite(station.id);
  const companyColors = COMPANY_BADGE_COLORS[station.company];

  return (
    <BottomSheet
      index={0}
      snapPoints={snapPoints}
      enablePanDownToClose
      onClose={onClose}
      backgroundStyle={{ backgroundColor: '#FFFFFF', borderRadius: 24 }}
      handleIndicatorStyle={{ backgroundColor: '#CBD5E1', width: 44 }}
    >
      <BottomSheetScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 36 }}
      >
        {/* Header */}
        <View className="flex-row items-start justify-between mb-3">
          <View className="flex-1 pr-3">
            <View className="flex-row items-center gap-2 mb-1.5">
              <View
                style={{ backgroundColor: companyColors.bg }}
                className="px-2.5 py-0.5 rounded-full"
              >
                <Text
                  style={{ color: companyColors.text }}
                  className="text-[11px] font-extrabold"
                >
                  {station.company}
                </Text>
              </View>
              <Text className="text-xs font-bold text-[#0A1D37]">
                {station.distance_km.toFixed(1)} km away
              </Text>
            </View>

            <Text className="text-lg font-extrabold text-[#0A1D37]">
              {station.name}
            </Text>
            <Text className="text-xs text-slate-500 mt-0.5">
              {station.address}, {station.city}
            </Text>
          </View>

          <View className="flex-row items-center gap-2">
            <Pressable
              onPress={() => toggleFavorite(station.id)}
              className={`w-8 h-8 rounded-full items-center justify-center ${
                saved ? 'bg-amber-100' : 'bg-slate-100'
              }`}
            >
              <Bookmark
                size={16}
                color={saved ? '#D97706' : '#0A1D37'}
                fill={saved ? '#F59E0B' : 'transparent'}
              />
            </Pressable>
            <Pressable
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
            >
              <X size={16} color="#0A1D37" />
            </Pressable>
          </View>
        </View>

        {/* Navigate & Action Row */}
        <View className="flex-row gap-2.5 mb-4">
            <Pressable
              onPress={() =>
                openStationNavigation(
                  station.latitude,
                  station.longitude,
                  userLocation
                )
              }
              className="flex-1 bg-[#0A1D37] h-11 rounded-xl flex-row items-center justify-center gap-2 active:scale-[0.98]"
            >
              <Navigation size={16} color="#FFFFFF" />
              <Text className="text-white font-bold text-sm">
                {t('navigate')}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => onOpenReport(station)}
              className="flex-1 bg-amber-500 h-11 rounded-xl flex-row items-center justify-center gap-2 active:scale-[0.98]"
            >
              <MessageSquarePlus size={16} color="#0A1D37" />
              <Text className="text-[#0A1D37] font-extrabold text-sm">
                {t('updateStatus')}
              </Text>
            </Pressable>
        </View>

        {/* Shed Manager Dedicated Action */}
        {isAssignedManager ? (
          <Pressable
            onPress={() => onOpenManager(station)}
            className="bg-emerald-600 h-11 rounded-xl flex-row items-center justify-center gap-2 mb-4"
          >
            <ShieldCheck size={17} color="#FFFFFF" />
            <Text className="text-white font-bold text-sm">
              Manage Station (Official)
            </Text>
          </Pressable>
        ) : null}

        {/* Next Bowser ETA Banner */}
        <View className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex-row items-center gap-3 mb-4">
          <View className="w-9 h-9 rounded-full bg-amber-500 items-center justify-center">
            <Truck size={18} color="#0A1D37" />
          </View>
          <View className="flex-1">
            <Text className="text-xs font-bold text-[#0A1D37]">
              {formatBowserEta(station.next_bowser_eta)}
            </Text>
            <Text className="text-[11px] text-amber-800 mt-0.5">
              Official bowser arrival estimate
            </Text>
          </View>
        </View>

        {/* Fuel Availability List */}
        <Text className="text-xs font-extrabold text-slate-500 uppercase tracking-wider mb-2.5">
          Live Fuel Availability
        </Text>

        <View className="gap-2.5">
          {FUEL_TYPES.map((fuelType) => {
            const status = station.fuel_statuses.find(
              (fs) => fs.fuel_type === fuelType
            );
            const available = status?.is_available ?? false;
            const queue = status?.queue_level ?? 'No Queue';
            const isShortOrNone =
              queue === 'No Queue' || queue === 'Short (5-15 mins)';

            const pillBg = !available
              ? 'bg-red-100'
              : isShortOrNone
              ? 'bg-green-100'
              : 'bg-amber-100';
            const pillText = !available
              ? 'text-red-700'
              : isShortOrNone
              ? 'text-green-700'
              : 'text-amber-800';

            return (
              <View
                key={fuelType}
                className="border border-slate-200 rounded-xl p-3 flex-row items-center justify-between bg-slate-50"
              >
                <View className="flex-row items-center gap-2.5">
                  <Fuel
                    size={16}
                    color={available ? '#16A34A' : '#DC2626'}
                  />
                  <View>
                    <View className="flex-row items-center gap-1.5">
                      <Text className="text-sm font-bold text-[#0A1D37]">
                        {fuelType}
                      </Text>
                      {status?.is_verified ? (
                        <View className="flex-row items-center gap-0.5 bg-blue-100 px-1.5 py-0.5 rounded-full">
                          <BadgeCheck size={11} color="#1D4ED8" />
                          <Text className="text-[9px] font-bold text-blue-700">
                            Verified by ShedLK
                          </Text>
                        </View>
                      ) : null}
                    </View>
                    <View className="flex-row items-center gap-1 mt-0.5">
                      <Clock size={10} color="#94A3B8" />
                      <Text className="text-[10px] text-slate-400">
                        Updated {formatUpdatedAt(status?.updated_at)}
                      </Text>
                    </View>
                  </View>
                </View>

                <View className={`${pillBg} px-2.5 py-1 rounded-full`}>
                  <Text className={`${pillText} text-[11px] font-bold`}>
                    {available ? queue : 'Out of Stock'}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </BottomSheetScrollView>
    </BottomSheet>
  );
}
