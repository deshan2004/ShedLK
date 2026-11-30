import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Search, ShieldCheck, User } from 'lucide-react-native';
import { isSupabaseConfigured, supabase } from '@/src/lib/supabase';
import type { Profile } from '@/src/types/database';

export default function AdminUsersScreen() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [roleFilter, setRoleFilter] = useState<'all' | 'user' | 'shed_manager'>(
    'all'
  );
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });
      setUsers((data as Profile[]) ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const channel = supabase
      .channel(`admin-users-${Date.now()}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'profiles' },
        loadUsers
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadUsers]);

  const filtered = users.filter((u) => {
    if (roleFilter !== 'all' && u.role !== roleFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        (u.full_name ?? '').toLowerCase().includes(q) ||
        (u.email ?? '').toLowerCase().includes(q) ||
        (u.phone ?? '').toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <View className="flex-1 bg-slate-50 p-5">
      <Text className="text-2xl font-extrabold text-[#0A1D37]">Users</Text>
      <Text className="text-xs text-slate-500 mt-0.5 mb-4">
        {users.length} registered profiles
      </Text>

      <View className="flex-row flex-wrap gap-2 mb-3">
        {(['all', 'user', 'shed_manager'] as const).map((r) => (
          <Pressable
            key={r}
            onPress={() => setRoleFilter(r)}
            className={`px-3.5 py-1.5 rounded-xl border ${
              roleFilter === r
                ? 'bg-[#0A1D37] border-[#0A1D37]'
                : 'bg-white border-slate-200'
            }`}
          >
            <Text
              className={`text-xs font-bold ${
                roleFilter === r ? 'text-white' : 'text-slate-600'
              }`}
            >
              {r === 'all'
                ? 'All Roles'
                : r === 'shed_manager'
                ? 'Shed Managers'
                : 'Users'}
            </Text>
          </Pressable>
        ))}
      </View>

      <View className="flex-row items-center bg-white border border-slate-200 rounded-xl px-3.5 h-10 mb-4">
        <Search size={15} color="#64748B" />
        <TextInput
          className="flex-1 ml-2 text-xs text-slate-900"
          placeholder="Search by user name or ID..."
          placeholderTextColor="#94A3B8"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#0A1D37" className="my-10" />
      ) : (
        <ScrollView contentContainerStyle={{ gap: 10, paddingBottom: 30 }}>
          {filtered.map((u) => (
            <View
              key={u.id}
              className="bg-white rounded-2xl p-4 border border-slate-200 flex-row items-center justify-between"
            >
              <View className="flex-row items-center gap-3 flex-1">
                <View className="w-10 h-10 rounded-full bg-slate-100 items-center justify-center">
                  <User size={18} color="#0A1D37" />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-extrabold text-[#0A1D37]">
                    {u.full_name || 'ShedLK Member'}
                  </Text>
                  <Text className="text-xs text-slate-600">
                    {u.email || u.id.slice(0, 8)}
                    {u.phone ? ` • ${u.phone}` : ''}
                  </Text>
                  <Text className="text-[11px] text-slate-400">
                    Joined {new Date(u.created_at).toLocaleDateString()}
                  </Text>
                </View>
              </View>

              <View
                className={`px-3 py-1 rounded-full flex-row items-center gap-1 ${
                  u.role === 'shed_manager' ? 'bg-green-100' : 'bg-slate-100'
                }`}
              >
                <ShieldCheck
                  size={12}
                  color={u.role === 'shed_manager' ? '#16A34A' : '#64748B'}
                />
                <Text
                  className={`text-[11px] font-bold ${
                    u.role === 'shed_manager'
                      ? 'text-green-700'
                      : 'text-slate-600'
                  }`}
                >
                  {u.role === 'shed_manager' ? 'Shed Manager' : 'User'}
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}
