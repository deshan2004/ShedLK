import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import {
  Building2,
  ChevronRight,
  Fuel,
  Globe,
  IdCard,
  LogOut,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Truck,
} from 'lucide-react-native';
import { ShedLogo } from '@/src/components/ShedLogo';
import { useAppAlert } from '@/src/context/AlertContext';
import { useAuth } from '@/src/context/AuthContext';
import {
  type AppLanguage,
  usePreferences,
} from '@/src/context/PreferencesContext';
import { supabase } from '@/src/lib/supabase';

const LANG_OPTIONS: { code: AppLanguage; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'si', label: 'සිංහල' },
  { code: 'ta', label: 'தமிழ்' },
];

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || 'M').trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function ManagerAccountScreen() {
  const { showAlert } = useAppAlert();
  const { user, profile, signOut } = useAuth();
  const { language, setLanguage, t } = usePreferences();
  const [stationInfo, setStationInfo] = useState<{
    name: string;
    company: string;
    address: string;
    city: string;
  } | null>(null);

  useEffect(() => {
    if (!profile?.assigned_station_id) return;
    supabase
      .from('stations')
      .select('name, company, address, city')
      .eq('id', profile.assigned_station_id)
      .single()
      .then(({ data }) => {
        if (data) setStationInfo(data);
      });
  }, [profile?.assigned_station_id]);

  const handleSignOutPress = () => {
    showAlert({
      title: 'Sign Out?',
      message:
        'Are you sure you want to sign out of your Verified Shed Manager account?',
      variant: 'warning',
      actions: [
        { label: 'Cancel', variant: 'secondary' },
        {
          label: 'Sign Out',
          variant: 'danger',
          onPress: async () => {
            await signOut();
            router.replace('/(auth)/login');
          },
        },
      ],
    });
  };

  return (
    <View className="flex-1 bg-slate-100">
      {/* Curved Navy Hero Header */}
      <View className="bg-[#0A1D37] pt-14 pb-14 px-5 rounded-b-[32px]">
        <ShedLogo size="sm" subtitle="Verified Manager Profile" />
      </View>

      <ScrollView
        className="flex-1 -mt-8"
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 36 }}
      >
        {/* Manager Glass Identity Card */}
        <View className="bg-white/95 rounded-3xl p-5 border border-white shadow-lg mb-4">
          <View className="flex-row items-center gap-4 mb-4">
            <View className="w-16 h-16 rounded-full bg-[#0A1D37] border-2 border-emerald-500 items-center justify-center shadow-sm">
              <Text className="text-amber-500 text-xl font-extrabold">
                {getInitials(profile?.full_name, user?.email)}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-lg font-extrabold text-[#0A1D37]">
                {profile?.full_name || 'Shed Manager'}
              </Text>
              <View className="flex-row items-center gap-1.5 bg-emerald-100 px-2.5 py-0.5 rounded-full self-start mt-1">
                <ShieldCheck size={12} color="#059669" />
                <Text className="text-[11px] font-extrabold text-emerald-700">
                  Verified Shed Manager
                </Text>
              </View>
            </View>
          </View>

          <View className="gap-2.5 pt-3 border-t border-slate-100">
            <View className="flex-row items-center gap-2.5">
              <Mail size={15} color="#64748B" />
              <Text className="text-xs text-slate-700">
                {user?.email || profile?.email || '—'}
              </Text>
            </View>
            {profile?.phone ? (
              <View className="flex-row items-center gap-2.5">
                <Phone size={15} color="#64748B" />
                <Text className="text-xs text-slate-700">{profile.phone}</Text>
              </View>
            ) : null}
            {profile?.manager_request_data?.manager_nic ? (
              <View className="flex-row items-center gap-2.5">
                <IdCard size={15} color="#64748B" />
                <Text className="text-xs text-slate-700">
                  NIC: {profile.manager_request_data.manager_nic}
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* Assigned Station Glass Card */}
        <View className="bg-white/95 rounded-3xl p-5 border border-white shadow-sm mb-4">
          <Text className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-2.5">
            Assigned Fuel Station
          </Text>

          <View className="flex-row items-center gap-3 mb-3">
            <View className="w-11 h-11 rounded-2xl bg-amber-100 items-center justify-center">
              <Building2 size={20} color="#D97706" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-extrabold text-[#0A1D37]">
                {stationInfo?.name ??
                  profile?.manager_request_data?.station_name ??
                  'Assigned Station'}
              </Text>
              <View className="flex-row items-center gap-1 mt-0.5">
                <MapPin size={11} color="#64748B" />
                <Text className="text-xs text-slate-500">
                  {stationInfo
                    ? `${stationInfo.address}, ${stationInfo.city}`
                    : profile?.manager_request_data?.station_city ?? 'Sri Lanka'}
                </Text>
              </View>
            </View>
          </View>

          <View className="flex-row gap-2">
            <Pressable
              onPress={() => router.push('/(manager)/update-stock')}
              className="flex-1 bg-slate-100 rounded-xl py-2.5 px-3 flex-row items-center justify-between active:scale-95"
            >
              <View className="flex-row items-center gap-1.5">
                <Fuel size={14} color="#0A1D37" />
                <Text className="text-xs font-bold text-[#0A1D37]">
                  Update Stock
                </Text>
              </View>
              <ChevronRight size={14} color="#64748B" />
            </Pressable>

            <Pressable
              onPress={() => router.push('/(manager)/update-bowser')}
              className="flex-1 bg-slate-100 rounded-xl py-2.5 px-3 flex-row items-center justify-between active:scale-95"
            >
              <View className="flex-row items-center gap-1.5">
                <Truck size={14} color="#0A1D37" />
                <Text className="text-xs font-bold text-[#0A1D37]">
                  Bowser ETA
                </Text>
              </View>
              <ChevronRight size={14} color="#64748B" />
            </Pressable>
          </View>
        </View>

        {/* Language Switcher Glass Card */}
        <View className="bg-white/95 rounded-3xl p-5 border border-white shadow-sm mb-4">
          <View className="flex-row items-center gap-2 mb-3">
            <Globe size={17} color="#0A1D37" />
            <Text className="text-sm font-extrabold text-[#0A1D37]">
              {t('languageTitle')}
            </Text>
          </View>

          <View className="flex-row gap-2">
            {LANG_OPTIONS.map((opt) => {
              const active = language === opt.code;
              return (
                <Pressable
                  key={opt.code}
                  onPress={() => setLanguage(opt.code)}
                  className={`flex-1 py-2.5 rounded-xl border items-center active:scale-95 ${
                    active
                      ? 'bg-[#0A1D37] border-[#0A1D37]'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      active ? 'text-white' : 'text-slate-700'
                    }`}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Pressable
          onPress={handleSignOutPress}
          className="bg-red-50 border border-red-200 h-12 rounded-2xl flex-row items-center justify-center gap-2 active:scale-[0.98]"
        >
          <LogOut size={17} color="#DC2626" />
          <Text className="text-red-600 font-extrabold text-sm">Sign Out</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
