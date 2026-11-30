import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import {
  Building2,
  LogOut,
  Mail,
  Phone,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react-native';
import { ShedLogo } from '@/src/components/ShedLogo';
import { useAppAlert } from '@/src/context/AlertContext';
import { useAuth } from '@/src/context/AuthContext';

export default function ManagerAccountScreen() {
  const { showAlert } = useAppAlert();
  const { user, profile, signOut } = useAuth();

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
      <View className="bg-[#0A1D37] pt-14 pb-6 px-5">
        <ShedLogo size="sm" subtitle="Manager Account" />
      </View>

      <View className="p-5 flex-1">
        <View className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm mb-4">
          <View className="flex-row items-center gap-3.5 mb-4">
            <View className="w-14 h-14 rounded-full bg-[#0A1D37] items-center justify-center">
              <UserIcon size={26} color="#F59E0B" />
            </View>
            <View className="flex-1">
              <Text className="text-lg font-extrabold text-[#0A1D37]">
                {profile?.full_name || 'Shed Manager'}
              </Text>
              <View className="flex-row items-center gap-1.5 bg-green-100 px-2.5 py-0.5 rounded-full self-start mt-1">
                <ShieldCheck size={12} color="#16A34A" />
                <Text className="text-[11px] font-bold text-green-700">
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
            {profile?.manager_request_data?.station_name ? (
              <View className="flex-row items-center gap-2.5">
                <Building2 size={15} color="#0A1D37" />
                <Text className="text-xs font-bold text-[#0A1D37]">
                  {profile.manager_request_data.station_company} —{' '}
                  {profile.manager_request_data.station_name}
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        <Pressable
          onPress={handleSignOutPress}
          className="bg-red-50 border border-red-200 h-12 rounded-2xl flex-row items-center justify-center gap-2 active:bg-red-100"
        >
          <LogOut size={17} color="#DC2626" />
          <Text className="text-red-600 font-extrabold text-sm">Sign Out</Text>
        </Pressable>
      </View>
    </View>
  );
}
