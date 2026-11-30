import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import {
  ChevronRight,
  Fuel,
  MapPin,
  Settings,
  ShieldCheck,
  Truck,
  User,
  Users,
} from 'lucide-react-native';
import { ShedLogo } from '@/src/components/ShedLogo';
import { FUEL_TYPES } from '@/src/constants/fuel';
import { useAuth } from '@/src/context/AuthContext';
import { supabase } from '@/src/lib/supabase';
import type { FuelStatus, Station } from '@/src/types/database';

function formatBowserTime(isoDate: string | null): string {
  if (!isoDate) return 'Not scheduled';
  const d = new Date(isoDate);
  const now = new Date();
  const isToday =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();
  const timeStr = d.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
  const dayStr = isToday
    ? 'Today'
    : d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  return `${dayStr} at ${timeStr}`;
}

export default function ManagerDashboardScreen() {
  const { profile } = useAuth();
  const [station, setStation] = useState<Station | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchAssignedStation = useCallback(async () => {
    if (!profile?.assigned_station_id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const { data: stationData } = await supabase
        .from('stations')
        .select('*')
        .eq('id', profile.assigned_station_id)
        .single();

      const { data: fuelData } = await supabase
        .from('fuel_status')
        .select('*')
        .eq('station_id', profile.assigned_station_id);

      if (stationData) {
        setStation({
          ...(stationData as unknown as Station),
          distance_km: 0,
          fuel_statuses: (fuelData as FuelStatus[]) ?? [],
        });
      }
    } finally {
      setLoading(false);
    }
  }, [profile?.assigned_station_id]);

  useEffect(() => {
    fetchAssignedStation();
  }, [fetchAssignedStation]);

  useEffect(() => {
    if (!profile?.assigned_station_id) return;
    const stationId = profile.assigned_station_id;
    const channel = supabase
      .channel(`manager-station-${stationId}-${Date.now()}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'fuel_status',
          filter: `station_id=eq.${stationId}`,
        },
        fetchAssignedStation
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'stations',
          filter: `id=eq.${stationId}`,
        },
        fetchAssignedStation
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile?.assigned_station_id, fetchAssignedStation]);

  const activeQueue =
    station?.fuel_statuses.find((fs) => fs.is_available)?.queue_level ??
    'No Queue';

  return (
    <View className="flex-1 bg-slate-100">
      {/* Top Navy Header (Canva Manager Page 1) */}
      <View className="bg-[#0A1D37] pt-12 pb-10 px-5">
        <View className="items-center mb-4">
          <ShedLogo
            size="md"
            subtitle="Fuel Availability & Queue Tracker"
          />
        </View>

        <View className="flex-row items-center gap-3">
          <View className="w-12 h-12 rounded-full border-2 border-slate-400 bg-[#132B4C] items-center justify-center">
            <User size={24} color="#FFFFFF" />
          </View>
          <View>
            <Text className="text-white text-lg font-extrabold">
              {profile?.full_name || 'Shed Manager'}
            </Text>
            <View className="flex-row items-center gap-1.5 bg-[#132B4C] px-2.5 py-0.5 rounded-full mt-0.5 self-start border border-slate-700">
              <ShieldCheck size={12} color="#F59E0B" />
              <Text className="text-slate-200 text-[11px] font-semibold">
                Verified Shed Manager
              </Text>
            </View>
          </View>
        </View>
      </View>

      <ScrollView
        className="flex-1 -mt-6"
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={fetchAssignedStation} />
        }
      >
        {loading && !station ? (
          <View className="bg-white rounded-2xl p-10 items-center justify-center shadow-sm">
            <ActivityIndicator size="large" color="#0A1D37" />
          </View>
        ) : !station ? (
          <View className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm items-center">
            <Text className="text-base font-extrabold text-[#0A1D37]">
              No Station Assigned Yet
            </Text>
            <Text className="text-xs text-slate-500 text-center mt-1.5 leading-5">
              Ask an administrator to assign your station ID in Supabase
              profiles.assigned_station_id.
            </Text>
          </View>
        ) : (
          <>
            {/* Station Overview Glass Card */}
            <View className="bg-white/95 rounded-3xl p-4 border border-white/80 shadow-md flex-row items-center justify-between mb-3.5">
              <View className="flex-row items-center flex-1 mr-2">
                <View className="w-14 h-14 rounded-xl border border-slate-200 bg-slate-50 items-center justify-center mr-3">
                  <Text className="text-[10px] font-extrabold text-red-600 text-center">
                    {station.company === 'RM Parks (Shell)'
                      ? 'SHELL'
                      : station.company}
                  </Text>
                </View>

                <View className="flex-1">
                  <Text
                    numberOfLines={1}
                    className="text-base font-extrabold text-[#0A1D37]"
                  >
                    {station.name}
                  </Text>
                  <View className="bg-[#0A1D37] px-2.5 py-0.5 rounded-full self-start mt-1">
                    <Text className="text-white text-[10px] font-bold">
                      {station.company}
                    </Text>
                  </View>
                  <View className="flex-row items-center gap-1 mt-1">
                    <MapPin size={12} color="#64748B" />
                    <Text
                      numberOfLines={1}
                      className="text-xs text-slate-500 flex-1"
                    >
                      {station.address}, {station.city}
                    </Text>
                  </View>
                </View>
              </View>

              <View className="w-10 h-10 rounded-full bg-slate-100 items-center justify-center">
                <Fuel size={18} color="#0A1D37" />
              </View>
            </View>

            {/* 5 Fuel Status Tiles */}
            <View className="flex-row flex-wrap justify-between gap-y-2 mb-3.5">
              {FUEL_TYPES.map((fuelType) => {
                const status = station.fuel_statuses.find(
                  (fs) => fs.fuel_type === fuelType
                );
                const available = status?.is_available ?? false;
                const isLow =
                  available && status?.queue_level === 'Long (45+ mins)';

                const dotColor = !available
                  ? 'bg-red-600'
                  : isLow
                  ? 'bg-amber-500'
                  : 'bg-green-600';
                const labelText = !available
                  ? 'Out of stock'
                  : isLow
                  ? 'Low'
                  : 'Available';
                const labelColor = !available
                  ? 'text-red-600'
                  : isLow
                  ? 'text-amber-600'
                  : 'text-green-700';

                return (
                  <Pressable
                    key={fuelType}
                    onPress={() => router.push('/(manager)/update-stock')}
                    className="w-[31.5%] bg-white/95 rounded-2xl p-2.5 border border-white/80 items-center shadow-sm active:scale-95"
                  >
                    <Fuel size={20} color="#0A1D37" />
                    <Text
                      numberOfLines={1}
                      className="text-[11px] font-bold text-[#0A1D37] mt-1.5"
                    >
                      {fuelType}
                    </Text>
                    <View className="flex-row items-center gap-1 mt-1">
                      <View className={`w-2 h-2 rounded-full ${dotColor}`} />
                      <Text className={`text-[10px] font-bold ${labelColor}`}>
                        {labelText}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>

            {/* NEXT BOWER Card (Tappable -> Update Next Bowser) */}
            <Pressable
              onPress={() => router.push('/(manager)/update-bowser')}
              className="bg-amber-50 border border-amber-300 rounded-2xl p-4 flex-row items-center justify-between mb-3.5"
            >
              <View className="flex-row items-center gap-3 flex-1">
                <View className="w-12 h-12 rounded-full bg-white border border-amber-200 items-center justify-center">
                  <Truck size={22} color="#F59E0B" />
                </View>
                <View className="flex-1">
                  <Text className="text-[11px] font-extrabold text-amber-600 uppercase">
                    Next Bowser
                  </Text>
                  <Text className="text-base font-extrabold text-[#0A1D37]">
                    {formatBowserTime(station.next_bowser_eta)}
                  </Text>
                  <View className="bg-amber-400 px-2.5 py-0.5 rounded-full self-start mt-1 flex-row items-center gap-1">
                    <Users size={10} color="#0A1D37" />
                    <Text className="text-[10px] font-bold text-[#0A1D37]">
                      {activeQueue}
                    </Text>
                  </View>
                </View>
              </View>
              <ChevronRight size={20} color="#F59E0B" />
            </Pressable>

            {/* Manage Station Primary CTA (Update Official Stock) */}
            <Pressable
              onPress={() => router.push('/(manager)/update-stock')}
              className="bg-amber-500 active:bg-amber-600 h-12 rounded-xl flex-row items-center justify-center gap-2 shadow-sm mb-3"
            >
              <Settings size={18} color="#0A1D37" />
              <Text className="text-[#0A1D37] font-extrabold text-base">
                Manage Station
              </Text>
            </Pressable>

            {/* Quick Action Buttons: Bowser ETA & Queue Status */}
            <View className="flex-row gap-2.5">
              <Pressable
                onPress={() => router.push('/(manager)/update-bowser')}
                className="flex-1 bg-white border border-slate-200 h-11 rounded-xl flex-row items-center justify-center gap-1.5"
              >
                <Truck size={15} color="#0A1D37" />
                <Text className="text-[#0A1D37] font-bold text-xs">
                  Bowser ETA
                </Text>
              </Pressable>

              <Pressable
                onPress={() => router.push('/(manager)/update-queue')}
                className="flex-1 bg-white border border-slate-200 h-11 rounded-xl flex-row items-center justify-center gap-1.5"
              >
                <Users size={15} color="#0A1D37" />
                <Text className="text-[#0A1D37] font-bold text-xs">
                  Queue Status
                </Text>
              </Pressable>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}
