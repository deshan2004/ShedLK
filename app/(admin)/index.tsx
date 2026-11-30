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
  CheckCircle2,
  Clock,
  Flag,
  Fuel,
  TrendingUp,
  UserCheck,
} from 'lucide-react-native';
import { FUEL_COMPANIES } from '@/src/constants/fuel';
import { isSupabaseConfigured, supabase } from '@/src/lib/supabase';

interface OverviewStats {
  totalStations: number;
  activeManagers: number;
  pendingManagers: number;
  reportsToday: number;
  totalReports: number;
  outOfStockCount: number;
}

interface ActivityItem {
  id: string;
  fuel_type: string;
  is_available: boolean;
  queue_level: string;
  created_at: string;
  stations: { name: string; company: string } | null;
}

export default function AdminOverviewScreen() {
  const [stats, setStats] = useState<OverviewStats>({
    totalStations: 0,
    activeManagers: 0,
    pendingManagers: 0,
    reportsToday: 0,
    totalReports: 0,
    outOfStockCount: 0,
  });
  const [companyCounts, setCompanyCounts] = useState<Record<string, number>>({});
  const [recentActivity, setRecentActivity] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOverview = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const todayIso = new Date(
        new Date().setHours(0, 0, 0, 0)
      ).toISOString();

      const [
        stationsRes,
        managersRes,
        pendingRes,
        reportsRes,
        todayRes,
        fuelRes,
        activityRes,
      ] = await Promise.all([
        supabase.from('stations').select('id, company'),
        supabase
          .from('profiles')
          .select('id', { count: 'exact', head: true })
          .eq('role', 'shed_manager'),
        supabase
          .from('profiles')
          .select('id', { count: 'exact', head: true })
          .eq('requested_role', 'shed_manager')
          .eq('approval_status', 'pending'),
        supabase.from('reports').select('id', { count: 'exact', head: true }),
        supabase
          .from('reports')
          .select('id', { count: 'exact', head: true })
          .gte('created_at', todayIso),
        supabase
          .from('fuel_status')
          .select('id', { count: 'exact', head: true })
          .eq('is_available', false),
        supabase
          .from('reports')
          .select(
            'id, fuel_type, is_available, queue_level, created_at, stations(name, company)'
          )
          .order('created_at', { ascending: false })
          .limit(6),
      ]);

      const stationsList = stationsRes.data ?? [];
      const counts: Record<string, number> = {};
      for (const c of FUEL_COMPANIES) counts[c] = 0;
      for (const s of stationsList) {
        counts[s.company] = (counts[s.company] ?? 0) + 1;
      }

      setCompanyCounts(counts);
      setStats({
        totalStations: stationsList.length,
        activeManagers: managersRes.count ?? 0,
        pendingManagers: pendingRes.count ?? 0,
        reportsToday: todayRes.count ?? 0,
        totalReports: reportsRes.count ?? 0,
        outOfStockCount: fuelRes.count ?? 0,
      });
      setRecentActivity((activityRes.data as unknown as ActivityItem[]) ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const channel = supabase
      .channel(`admin-overview-${Date.now()}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'stations' },
        loadOverview
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'fuel_status' },
        loadOverview
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'profiles' },
        loadOverview
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reports' },
        loadOverview
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadOverview]);

  const kpiCards = [
    {
      label: 'Total stations',
      value: stats.totalStations,
      icon: Fuel,
      bg: 'bg-blue-50',
      color: '#2563EB',
    },
    {
      label: 'Active shed managers',
      value: stats.activeManagers,
      icon: UserCheck,
      bg: 'bg-green-50',
      color: '#16A34A',
    },
    {
      label: 'Pending verifications',
      value: stats.pendingManagers,
      icon: Clock,
      bg: 'bg-amber-50',
      color: '#D97706',
    },
    {
      label: 'Reports today',
      value: stats.reportsToday,
      icon: TrendingUp,
      bg: 'bg-indigo-50',
      color: '#4F46E5',
    },
    {
      label: 'Out of stock entries',
      value: stats.outOfStockCount,
      icon: Flag,
      bg: 'bg-red-50',
      color: '#DC2626',
    },
  ];

  return (
    <ScrollView
      className="flex-1 bg-slate-50"
      contentContainerStyle={{ padding: 20, paddingBottom: 36 }}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={loadOverview} />
      }
    >
      <View className="flex-row items-center justify-between mb-5">
        <View>
          <Text className="text-2xl font-extrabold text-[#0A1D37]">
            Overview
          </Text>
          <Text className="text-xs text-slate-500">
            Live ShedLK network metrics across Sri Lanka
          </Text>
        </View>
        <Pressable
          onPress={() => router.push('/(admin)/stations')}
          className="bg-amber-500 px-4 py-2 rounded-xl"
        >
          <Text className="text-[#0A1D37] text-xs font-extrabold">
            + Add Station
          </Text>
        </Pressable>
      </View>

      {loading && stats.totalStations === 0 ? (
        <ActivityIndicator size="large" color="#0A1D37" className="my-10" />
      ) : null}

      {/* KPI Row */}
      <View className="flex-row flex-wrap gap-3 mb-5">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <View
              key={kpi.label}
              className="flex-1 min-w-[155px] bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex-row items-center gap-3"
            >
              <View
                className={`w-11 h-11 rounded-xl ${kpi.bg} items-center justify-center`}
              >
                <Icon size={20} color={kpi.color} />
              </View>
              <View>
                <Text className="text-[11px] font-semibold text-slate-500">
                  {kpi.label}
                </Text>
                <Text className="text-xl font-extrabold text-[#0A1D37]">
                  {kpi.value}
                </Text>
              </View>
            </View>
          );
        })}
      </View>

      {/* Stations by Company */}
      <View className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm mb-5">
        <Text className="text-sm font-extrabold text-[#0A1D37] mb-3">
          Stations by Company
        </Text>
        <View className="gap-3">
          {FUEL_COMPANIES.map((company) => {
            const count = companyCounts[company] ?? 0;
            const pct =
              stats.totalStations > 0
                ? Math.round((count / stats.totalStations) * 100)
                : 0;
            return (
              <View key={company}>
                <View className="flex-row justify-between mb-1">
                  <Text className="text-xs font-bold text-[#0A1D37]">
                    {company}
                  </Text>
                  <Text className="text-xs font-semibold text-slate-500">
                    {count} stations ({pct}%)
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

      {/* Recent Activity */}
      <View className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
        <Text className="text-sm font-extrabold text-[#0A1D37] mb-3">
          Recent activity
        </Text>
        {recentActivity.length === 0 ? (
          <Text className="text-xs text-slate-400">
            No community reports submitted yet.
          </Text>
        ) : (
          <View className="gap-3">
            {recentActivity.map((item) => (
              <View
                key={item.id}
                className="flex-row items-center justify-between pb-2.5 border-b border-slate-100"
              >
                <View className="flex-row items-center gap-2.5 flex-1">
                  <CheckCircle2
                    size={18}
                    color={item.is_available ? '#16A34A' : '#DC2626'}
                  />
                  <View className="flex-1">
                    <Text
                      numberOfLines={1}
                      className="text-xs font-bold text-[#0A1D37]"
                    >
                      {item.stations?.name ?? 'Station'} — {item.fuel_type}
                    </Text>
                    <Text className="text-[11px] text-slate-500">
                      {item.is_available ? item.queue_level : 'Out of stock'}
                    </Text>
                  </View>
                </View>
                <Text className="text-[10px] text-slate-400">
                  {new Date(item.created_at).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}
