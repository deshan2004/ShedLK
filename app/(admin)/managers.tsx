import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import {
  Building2,
  Check,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react-native';
import { useAppAlert } from '@/src/context/AlertContext';
import { isSupabaseConfigured, supabase } from '@/src/lib/supabase';
import type { Profile } from '@/src/types/database';

type ManagerTab = 'pending' | 'approved' | 'rejected';

export default function AdminManagersScreen() {
  const { showAlert } = useAppAlert();
  const [tab, setTab] = useState<ManagerTab>('pending');
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProfiles = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });
      setProfiles((data as Profile[]) ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfiles();
  }, [fetchProfiles]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const channel = supabase
      .channel(`admin-managers-${Date.now()}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'profiles' },
        fetchProfiles
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchProfiles]);

  const handleApprove = async (p: Profile) => {
    const { error } = await supabase.rpc('admin_approve_shed_manager', {
      target_user_id: p.id,
    });

    if (error) {
      showAlert({
        title: 'Approval Failed',
        message: error.message,
        variant: 'error',
      });
      return;
    }

    fetchProfiles();
    showAlert({
      title: 'Shed Manager Approved!',
      message: `${p.full_name || p.email || 'Applicant'} is now a Verified Shed Manager.`,
      variant: 'success',
    });
  };

  const handleReject = async (p: Profile) => {
    const { error } = await supabase.rpc('admin_reject_shed_manager', {
      target_user_id: p.id,
    });

    if (error) {
      showAlert({
        title: 'Action Failed',
        message: error.message,
        variant: 'error',
      });
      return;
    }

    fetchProfiles();
    showAlert({
      title: 'Application Rejected',
      message: `${p.full_name || p.email || 'Applicant'} was moved to Rejected.`,
      variant: 'info',
    });
  };

  const pendingList = profiles.filter(
    (p) => p.requested_role === 'shed_manager' && p.approval_status === 'pending'
  );
  const approvedList = profiles.filter((p) => p.role === 'shed_manager');
  const rejectedList = profiles.filter((p) => p.approval_status === 'rejected');

  const activeList =
    tab === 'pending'
      ? pendingList
      : tab === 'approved'
      ? approvedList
      : rejectedList;

  return (
    <View className="flex-1 bg-slate-50 p-5">
      <Text className="text-2xl font-extrabold text-[#0A1D37]">
        Shed manager verification
      </Text>
      <Text className="text-xs text-slate-500 mt-0.5 mb-4">
        Real-time approval queue for station managers
      </Text>

      <View className="flex-row flex-wrap gap-2 mb-4">
        <Pressable
          onPress={() => setTab('pending')}
          className={`px-4 py-2 rounded-xl border ${
            tab === 'pending'
              ? 'bg-amber-500 border-amber-500'
              : 'bg-white border-slate-200'
          }`}
        >
          <Text
            className={`text-xs font-extrabold ${
              tab === 'pending' ? 'text-[#0A1D37]' : 'text-slate-600'
            }`}
          >
            Pending ({pendingList.length})
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setTab('approved')}
          className={`px-4 py-2 rounded-xl border ${
            tab === 'approved'
              ? 'bg-[#0A1D37] border-[#0A1D37]'
              : 'bg-white border-slate-200'
          }`}
        >
          <Text
            className={`text-xs font-bold ${
              tab === 'approved' ? 'text-white' : 'text-slate-600'
            }`}
          >
            Approved ({approvedList.length})
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setTab('rejected')}
          className={`px-4 py-2 rounded-xl border ${
            tab === 'rejected'
              ? 'bg-red-600 border-red-600'
              : 'bg-white border-slate-200'
          }`}
        >
          <Text
            className={`text-xs font-bold ${
              tab === 'rejected' ? 'text-white' : 'text-slate-600'
            }`}
          >
            Rejected ({rejectedList.length})
          </Text>
        </Pressable>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#0A1D37" className="my-10" />
      ) : (
        <ScrollView contentContainerStyle={{ gap: 10, paddingBottom: 30 }}>
          {activeList.length === 0 ? (
            <View className="bg-white rounded-2xl p-8 border border-slate-200 items-center">
              <UserCheck size={28} color="#94A3B8" />
              <Text className="text-xs text-slate-500 mt-2">
                No {tab} shed manager applications.
              </Text>
            </View>
          ) : (
            activeList.map((p) => {
              const req = p.manager_request_data;
              return (
                <View
                  key={p.id}
                  className="bg-white rounded-2xl p-4 border border-slate-200 flex-row items-center justify-between flex-wrap gap-3"
                >
                  <View className="flex-1 min-w-[240px]">
                    <View className="flex-row items-center gap-1.5 mb-1">
                      <ShieldCheck
                        size={15}
                        color={
                          p.role === 'shed_manager' ? '#16A34A' : '#F59E0B'
                        }
                      />
                      <Text className="text-sm font-extrabold text-[#0A1D37]">
                        {p.full_name || 'Applicant'}
                      </Text>
                    </View>

                    <View className="flex-row flex-wrap gap-x-4 gap-y-1">
                      {p.email ? (
                        <View className="flex-row items-center gap-1">
                          <Mail size={11} color="#64748B" />
                          <Text className="text-xs text-slate-600">
                            {p.email}
                          </Text>
                        </View>
                      ) : null}
                      {p.phone ? (
                        <View className="flex-row items-center gap-1">
                          <Phone size={11} color="#64748B" />
                          <Text className="text-xs text-slate-600">
                            {p.phone}
                          </Text>
                        </View>
                      ) : null}
                    </View>

                    {req?.station_name ? (
                      <View className="mt-2 bg-slate-50 border border-slate-200 rounded-xl p-2.5 gap-1">
                        <View className="flex-row items-center gap-1.5">
                          <Building2 size={12} color="#0A1D37" />
                          <Text className="text-xs font-bold text-[#0A1D37]">
                            {req.station_company} — {req.station_name}
                          </Text>
                        </View>
                        <View className="flex-row flex-wrap gap-x-3 gap-y-0.5">
                          {req.station_city ? (
                            <View className="flex-row items-center gap-1">
                              <MapPin size={11} color="#F59E0B" />
                              <Text className="text-[11px] text-slate-600">
                                {req.station_city}
                              </Text>
                            </View>
                          ) : null}
                          {req.dealer_registration_id ? (
                            <Text className="text-[11px] text-slate-500">
                              Dealer ID: {req.dealer_registration_id}
                            </Text>
                          ) : null}
                          {req.manager_nic ? (
                            <Text className="text-[11px] text-slate-500">
                              NIC: {req.manager_nic}
                            </Text>
                          ) : null}
                        </View>
                      </View>
                    ) : null}
                  </View>

                  <View className="flex-row gap-2">
                    {tab !== 'approved' ? (
                      <Pressable
                        onPress={() => handleApprove(p)}
                        className="bg-green-600 px-3.5 py-2 rounded-xl flex-row items-center gap-1"
                      >
                        <Check size={14} color="#FFFFFF" />
                        <Text className="text-white text-xs font-bold">
                          Approve
                        </Text>
                      </Pressable>
                    ) : null}

                    {tab !== 'rejected' ? (
                      <Pressable
                        onPress={() => handleReject(p)}
                        className="border border-red-300 px-3.5 py-2 rounded-xl flex-row items-center gap-1"
                      >
                        <X size={14} color="#DC2626" />
                        <Text className="text-red-600 text-xs font-bold">
                          {tab === 'approved' ? 'Revoke' : 'Reject'}
                        </Text>
                      </Pressable>
                    ) : null}
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>
      )}
    </View>
  );
}
