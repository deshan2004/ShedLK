import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ClipboardList, Clock, Search, ShieldCheck } from 'lucide-react-native';
import { isSupabaseConfigured, supabase } from '@/src/lib/supabase';

interface AuditLogRow {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: Record<string, unknown> | null;
  created_at: string;
}

const ACTION_FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'Approvals', value: 'MANAGER' },
  { label: 'Stations', value: 'STATION' },
  { label: 'Stock & Bowser', value: 'OFFICIAL' },
  { label: 'Reports', value: 'REPORT' },
] as const;

function getActionBadgeStyle(action: string): { bg: string; text: string } {
  if (action.includes('APPROVED') || action.includes('ADDED')) {
    return { bg: 'bg-green-100', text: 'text-green-700' };
  }
  if (action.includes('REJECTED')) {
    return { bg: 'bg-red-100', text: 'text-red-700' };
  }
  if (action.includes('BOWSER') || action.includes('STOCK')) {
    return { bg: 'bg-amber-100', text: 'text-amber-800' };
  }
  return { bg: 'bg-slate-100', text: 'text-slate-700' };
}

export default function AdminAuditLogScreen() {
  const [logs, setLogs] = useState<AuditLogRow[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadLogs = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { data } = await supabase
        .from('audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);
      setLogs((data as AuditLogRow[]) ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const channel = supabase
      .channel(`admin-audit-${Date.now()}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'audit_logs' },
        loadLogs
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadLogs]);

  const filtered = logs.filter((log) => {
    if (filter !== 'all' && !log.action.includes(filter)) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        log.action.toLowerCase().includes(q) ||
        log.entity_type.toLowerCase().includes(q) ||
        JSON.stringify(log.details ?? {})
          .toLowerCase()
          .includes(q)
      );
    }
    return true;
  });

  return (
    <ScrollView
      className="flex-1 bg-slate-50"
      contentContainerStyle={{ padding: 20, paddingBottom: 36 }}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={loadLogs} />
      }
    >
      <View className="flex-row items-center gap-2 mb-1">
        <ShieldCheck size={22} color="#F59E0B" />
        <Text className="text-2xl font-extrabold text-[#0A1D37]">
          Audit Log
        </Text>
      </View>
      <Text className="text-xs text-slate-500 mb-4">
        Real-time security & activity trail across ShedLK
      </Text>

      <View className="flex-row flex-wrap gap-2 mb-3">
        {ACTION_FILTERS.map((f) => (
          <Pressable
            key={f.value}
            onPress={() => setFilter(f.value)}
            className={`px-3.5 py-1.5 rounded-xl border ${
              filter === f.value
                ? 'bg-[#0A1D37] border-[#0A1D37]'
                : 'bg-white border-slate-200'
            }`}
          >
            <Text
              className={`text-xs font-bold ${
                filter === f.value ? 'text-white' : 'text-slate-600'
              }`}
            >
              {f.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <View className="flex-row items-center bg-white border border-slate-200 rounded-xl px-3.5 h-10 mb-4">
        <Search size={15} color="#64748B" />
        <TextInput
          className="flex-1 ml-2 text-xs text-slate-900"
          placeholder="Search audit actions, stations, or details..."
          placeholderTextColor="#94A3B8"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {loading && logs.length === 0 ? (
        <ActivityIndicator size="large" color="#0A1D37" className="my-10" />
      ) : filtered.length === 0 ? (
        <View className="bg-white rounded-2xl p-8 border border-slate-200 items-center">
          <ClipboardList size={28} color="#94A3B8" />
          <Text className="text-xs text-slate-500 mt-2">
            No audit log events recorded yet.
          </Text>
        </View>
      ) : (
        <View className="gap-2.5">
          {filtered.map((log) => {
            const badge = getActionBadgeStyle(log.action);
            return (
              <View
                key={log.id}
                className="bg-white rounded-2xl p-4 border border-slate-200 flex-row items-center justify-between flex-wrap gap-2"
              >
                <View className="flex-1 min-w-[220px]">
                  <View className="flex-row items-center gap-2 mb-1">
                    <View className={`${badge.bg} px-2.5 py-0.5 rounded-full`}>
                      <Text className={`${badge.text} text-[10px] font-extrabold`}>
                        {log.action}
                      </Text>
                    </View>
                    <Text className="text-[11px] font-semibold text-slate-500">
                      {log.entity_type}
                    </Text>
                  </View>
                  {log.details ? (
                    <Text
                      numberOfLines={2}
                      className="text-xs text-slate-700 font-mono"
                    >
                      {JSON.stringify(log.details)}
                    </Text>
                  ) : null}
                </View>

                <View className="flex-row items-center gap-1">
                  <Clock size={11} color="#94A3B8" />
                  <Text className="text-[10px] text-slate-400">
                    {new Date(log.created_at).toLocaleString()}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}
