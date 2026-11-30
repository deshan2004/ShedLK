import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { Clock, Flag, Fuel, MapPin } from 'lucide-react-native';
import { isSupabaseConfigured, supabase } from '@/src/lib/supabase';

interface ModerationRow {
  id: string;
  fuel_type: string;
  is_available: boolean;
  queue_level: string;
  distance_meters: number | null;
  created_at: string;
  stations: { name: string; company: string; city: string } | null;
}

export default function AdminReportsScreen() {
  const [reports, setReports] = useState<ModerationRow[]>([]);
  const [loading, setLoading] = useState(true);

  const loadReports = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from('reports')
        .select(
          'id, fuel_type, is_available, queue_level, distance_meters, created_at, stations(name, company, city)'
        )
        .order('created_at', { ascending: false })
        .limit(50);

      setReports((data as unknown as ModerationRow[]) ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const channel = supabase
      .channel(`admin-reports-${Date.now()}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reports' },
        loadReports
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadReports]);

  return (
    <ScrollView
      className="flex-1 bg-slate-50"
      contentContainerStyle={{ padding: 20, paddingBottom: 36 }}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={loadReports} />
      }
    >
      <Text className="text-2xl font-extrabold text-[#0A1D37]">
        Reports Moderation
      </Text>
      <Text className="text-xs text-slate-500 mt-0.5 mb-4">
        100m geofence-verified community fuel & queue submissions
      </Text>

      {loading && reports.length === 0 ? (
        <ActivityIndicator size="large" color="#0A1D37" className="my-10" />
      ) : reports.length === 0 ? (
        <View className="bg-white rounded-2xl p-8 border border-slate-200 items-center">
          <Flag size={28} color="#94A3B8" />
          <Text className="text-xs text-slate-500 mt-2">
            No community reports yet.
          </Text>
        </View>
      ) : (
        <View className="gap-2.5">
          {reports.map((r) => (
            <View
              key={r.id}
              className="bg-white rounded-2xl p-4 border border-slate-200 flex-row items-center justify-between"
            >
              <View className="flex-1 mr-3">
                <Text className="text-sm font-extrabold text-[#0A1D37]">
                  {r.stations?.name ?? 'Unknown Station'}
                </Text>
                <View className="flex-row items-center gap-3 mt-1">
                  <View className="flex-row items-center gap-1">
                    <Fuel size={12} color="#0A1D37" />
                    <Text className="text-xs font-semibold text-slate-700">
                      {r.fuel_type}
                    </Text>
                  </View>
                  {r.distance_meters !== null ? (
                    <View className="flex-row items-center gap-1">
                      <MapPin size={12} color="#16A34A" />
                      <Text className="text-xs font-semibold text-green-700">
                        {Math.round(r.distance_meters)}m geofence OK
                      </Text>
                    </View>
                  ) : null}
                </View>
              </View>

              <View className="items-end gap-1">
                <View
                  className={`px-2.5 py-0.5 rounded-full ${
                    r.is_available ? 'bg-green-100' : 'bg-red-100'
                  }`}
                >
                  <Text
                    className={`text-[10px] font-bold ${
                      r.is_available ? 'text-green-700' : 'text-red-700'
                    }`}
                  >
                    {r.is_available ? r.queue_level : 'Out of stock'}
                  </Text>
                </View>
                <View className="flex-row items-center gap-1">
                  <Clock size={10} color="#94A3B8" />
                  <Text className="text-[10px] text-slate-400">
                    {new Date(r.created_at).toLocaleString()}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
