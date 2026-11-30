import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { BarChart3 } from 'lucide-react-native';
import { supabase } from '@/src/lib/supabase';

export default function AdminAnalyticsScreen() {
  const [cityStats, setCityStats] = useState<[string, number][]>([]);
  const [companyStats, setCompanyStats] = useState<[string, number][]>([]);
  const [totalStations, setTotalStations] = useState(0);
  const [totalReports, setTotalReports] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const [stationsRes, reportsRes] = await Promise.all([
        supabase.from('stations').select('city, company'),
        supabase.from('reports').select('id', { count: 'exact', head: true }),
      ]);

      const stations = stationsRes.data ?? [];
      setTotalStations(stations.length);
      setTotalReports(reportsRes.count ?? 0);

      const byCity: Record<string, number> = {};
      const byCompany: Record<string, number> = {};
      for (const s of stations) {
        byCity[s.city] = (byCity[s.city] ?? 0) + 1;
        byCompany[s.company] = (byCompany[s.company] ?? 0) + 1;
      }

      setCityStats(
        Object.entries(byCity).sort((a, b) => b[1] - a[1])
      );
      setCompanyStats(
        Object.entries(byCompany).sort((a, b) => b[1] - a[1])
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  return (
    <ScrollView
      className="flex-1 bg-slate-50"
      contentContainerStyle={{ padding: 20, paddingBottom: 36 }}
    >
      <Text className="text-2xl font-extrabold text-[#0A1D37]">Analytics</Text>
      <Text className="text-xs text-slate-500 mt-0.5 mb-5">
        Regional coverage & fuel company breakdown
      </Text>

      {loading ? (
        <ActivityIndicator size="large" color="#0A1D37" className="my-10" />
      ) : (
        <>
          <View className="flex-row gap-3 mb-5">
            <View className="flex-1 bg-white rounded-2xl p-4 border border-slate-200">
              <Text className="text-xs text-slate-500 font-semibold">
                Active Stations
              </Text>
              <Text className="text-2xl font-extrabold text-[#0A1D37] mt-1">
                {totalStations}
              </Text>
            </View>
            <View className="flex-1 bg-white rounded-2xl p-4 border border-slate-200">
              <Text className="text-xs text-slate-500 font-semibold">
                Total Reports
              </Text>
              <Text className="text-2xl font-extrabold text-[#0A1D37] mt-1">
                {totalReports}
              </Text>
            </View>
          </View>

          <View className="bg-white rounded-2xl p-5 border border-slate-200 mb-5">
            <View className="flex-row items-center gap-2 mb-3">
              <BarChart3 size={16} color="#F59E0B" />
              <Text className="text-sm font-extrabold text-[#0A1D37]">
                Stations per City / District
              </Text>
            </View>
            <View className="gap-3">
              {cityStats.map(([city, count]) => {
                const pct =
                  totalStations > 0
                    ? Math.round((count / totalStations) * 100)
                    : 0;
                return (
                  <View key={city}>
                    <View className="flex-row justify-between mb-1">
                      <Text className="text-xs font-bold text-[#0A1D37]">
                        {city}
                      </Text>
                      <Text className="text-xs text-slate-500">{count}</Text>
                    </View>
                    <View className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <View
                        style={{ width: `${pct}%` }}
                        className="h-full bg-[#0A1D37] rounded-full"
                      />
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

          <View className="bg-white rounded-2xl p-5 border border-slate-200">
            <Text className="text-sm font-extrabold text-[#0A1D37] mb-3">
              Stations by Fuel Company
            </Text>
            <View className="gap-3">
              {companyStats.map(([comp, count]) => {
                const pct =
                  totalStations > 0
                    ? Math.round((count / totalStations) * 100)
                    : 0;
                return (
                  <View key={comp}>
                    <View className="flex-row justify-between mb-1">
                      <Text className="text-xs font-bold text-[#0A1D37]">
                        {comp}
                      </Text>
                      <Text className="text-xs text-slate-500">
                        {count} ({pct}%)
                      </Text>
                    </View>
                    <View className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <View
                        style={{ width: `${pct}%` }}
                        className="h-full bg-amber-500 rounded-full"
                      />
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );
}
