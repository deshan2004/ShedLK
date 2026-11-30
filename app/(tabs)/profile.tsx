import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import {
  Bookmark,
  Globe,
  LogOut,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react-native';
import { ShedLogo } from '@/src/components/ShedLogo';
import { useAuth } from '@/src/context/AuthContext';
import {
  type AppLanguage,
  usePreferences,
} from '@/src/context/PreferencesContext';

const LANG_OPTIONS: { code: AppLanguage; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'si', label: 'සිංහල' },
  { code: 'ta', label: 'தமிழ்' },
];

export default function ProfileScreen() {
  const { user, profile, signOut } = useAuth();
  const { language, setLanguage, favoriteIds, t } = usePreferences();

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

            {profile?.role === 'shed_manager' ? (
              <Pressable
                onPress={() => router.push('/(manager)')}
                className="bg-amber-500 h-11 rounded-xl flex-row items-center justify-center gap-2 mb-3"
              >
                <ShieldCheck size={17} color="#0A1D37" />
                <Text className="text-[#0A1D37] font-extrabold text-sm">
                  Open Shed Manager Dashboard
                </Text>
              </Pressable>
            ) : null}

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

        {/* Language Switcher & Saved Sheds */}
        <View className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm mt-4">
          <View className="flex-row items-center gap-2 mb-3">
            <Globe size={16} color="#0A1D37" />
            <Text className="text-sm font-extrabold text-[#0A1D37]">
              {t('languageTitle')}
            </Text>
          </View>

          <View className="flex-row gap-2 mb-4">
            {LANG_OPTIONS.map((opt) => {
              const active = language === opt.code;
              return (
                <Pressable
                  key={opt.code}
                  onPress={() => setLanguage(opt.code)}
                  className={`flex-1 py-2 rounded-xl border items-center ${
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

          <View className="flex-row items-center gap-2 pt-3 border-t border-slate-100">
            <Bookmark size={15} color="#F59E0B" fill="#F59E0B" />
            <Text className="text-xs font-semibold text-slate-600">
              {t('savedOnly')}: {favoriteIds.length} stations
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}
