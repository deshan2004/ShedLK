import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  View,
} from 'react-native';
import { Clock, Fuel, MapPin } from 'lucide-react-native';
import { ShedLogo } from '@/src/components/ShedLogo';
import { isSupabaseConfigured, supabase } from '@/src/lib/supabase';

interface ReportFeedItem {
  id: string;
  fuel_type: string;
  is_available: boolean;
  queue_level: string;
  distance_meters: number | null;
  created_at: string;
  stations: {
    name: string;
    company: string;
    city: string;
  } | null;
}

export default function ReportsScreen() {
  const [reports, setReports] = useState<ReportFeedItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchReports = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('reports')
        .select(
          'id, fuel_type, is_available, queue_level, distance_meters, created_at, stations(name, company, city)'
        )
        .order('created_at', { ascending: false })
        .limit(30);

      if (!error && data) {
        setReports(data as unknown as ReportFeedItem[]);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  return (
    <View className="flex-1 bg-slate-100">
      <View className="bg-[#0A1D37] pt-14 pb-6 px-5 rounded-b-[28px]">
        <ShedLogo size="sm" subtitle="Live Community Reports" />
        <View className="flex-row items-center gap-1.5 mt-2">
          <View className="w-2 h-2 rounded-full bg-green-500" />
          <Text className="text-slate-300 text-xs font-medium">
            100m geofence verified updates
          </Text>
        </View>
      </View>

      {loading && reports.length === 0 ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#0A1D37" />
        </View>
      ) : (
        <FlatList
          data={reports}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 32 }}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={fetchReports} />
          }
          ListEmptyComponent={
            <View className="bg-white/95 rounded-3xl p-6 border border-white shadow-sm items-center mt-4">
              <Fuel size={28} color="#F59E0B" />
              <Text className="text-sm font-bold text-[#0A1D37] mt-2">
                No community reports yet
              </Text>
              <Text className="text-xs text-slate-500 text-center mt-1">
                Tap any station on the Map or Stations tab to submit a 100m
                geofenced live update.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View className="bg-white/95 rounded-2xl p-4 border border-white shadow-sm">
              <View className="flex-row items-center justify-between mb-1.5">
                <Text className="text-sm font-extrabold text-[#0A1D37] flex-1 mr-2">
                  {item.stations?.name ?? 'Fuel Station'}
                </Text>
                <View
                  className={`px-2.5 py-0.5 rounded-full ${
                    item.is_available ? 'bg-green-100' : 'bg-red-100'
                  }`}
                >
                  <Text
                    className={`text-[10px] font-bold ${
                      item.is_available ? 'text-green-700' : 'text-red-700'
                    }`}
                  >
                    {item.is_available ? item.queue_level : 'Out of Stock'}
                  </Text>
                </View>
              </View>

              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-1.5">
                  <Fuel size={13} color="#0A1D37" />
                  <Text className="text-xs font-semibold text-slate-700">
                    {item.fuel_type}
                  </Text>
                  {item.distance_meters !== null ? (
                    <View className="flex-row items-center gap-0.5 ml-2">
                      <MapPin size={11} color="#16A34A" />
                      <Text className="text-[10px] text-green-700 font-semibold">
                        Verified ({Math.round(item.distance_meters)}m)
                      </Text>
                    </View>
                  ) : null}
                </View>

                <View className="flex-row items-center gap-1">
                  <Clock size={11} color="#94A3B8" />
                  <Text className="text-[10px] text-slate-400">
                    {new Date(item.created_at).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}
