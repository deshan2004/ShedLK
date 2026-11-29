import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { LogOut, ShieldCheck, User as UserIcon } from 'lucide-react-native';
import { ShedLogo } from '@/src/components/ShedLogo';
import { useAuth } from '@/src/context/AuthContext';

export default function ProfileScreen() {
  const { user, profile, signOut } = useAuth();

  return (
    <View className="flex-1 bg-slate-100">
      {/* Navy Header */}
      <View className="bg-[#0A1D37] pt-14 pb-6 px-5">
        <ShedLogo size="sm" subtitle="Account & Role" />
      </View>

      <View className="p-5 flex-1">
        {user ? (
          <View className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <View className="flex-row items-center gap-3.5 mb-4">
              <View className="w-14 h-14 rounded-full bg-[#0A1D37] items-center justify-center">
                <UserIcon size={26} color="#F59E0B" />
              </View>
              <View className="flex-1">
                <Text className="text-lg font-extrabold text-[#0A1D37]">
                  {profile?.full_name || 'ShedLK Member'}
                </Text>
                <Text className="text-xs text-slate-500 mt-0.5">
                  {user.email}
                </Text>
              </View>
            </View>

            <View className="flex-row items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3 mb-5">
              <ShieldCheck
                size={18}
                color={profile?.role === 'shed_manager' ? '#059669' : '#0A1D37'}
              />
              <Text className="text-xs font-bold text-[#0A1D37]">
                Role:{' '}
                {profile?.role === 'shed_manager'
                  ? 'Verified Shed Manager'
                  : 'Community User'}
              </Text>
            </View>

            <Pressable
              onPress={signOut}
              className="bg-red-50 border border-red-200 h-11 rounded-xl flex-row items-center justify-center gap-2"
            >
              <LogOut size={16} color="#DC2626" />
              <Text className="text-red-600 font-bold text-sm">Sign Out</Text>
            </Pressable>
          </View>
        ) : (
          <View className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm items-center">
            <Text className="text-lg font-extrabold text-[#0A1D37] mb-1">
              Join ShedLK
            </Text>
            <Text className="text-xs text-slate-500 text-center mb-5 leading-5">
              Sign in to report live fuel availability and queue lengths when
              you are at a station.
            </Text>

            <Pressable
              onPress={() => router.push('/(auth)/login')}
              className="w-full bg-amber-500 h-11 rounded-xl items-center justify-center mb-2.5"
            >
              <Text className="text-[#0A1D37] font-extrabold text-sm">
                Login
              </Text>
            </Pressable>

            <Pressable
              onPress={() => router.push('/(auth)/register')}
              className="w-full border border-[#0A1D37] h-11 rounded-xl items-center justify-center"
            >
              <Text className="text-[#0A1D37] font-bold text-sm">
                Create Account
              </Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}
