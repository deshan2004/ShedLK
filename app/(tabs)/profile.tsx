import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import {
  Award,
  Bookmark,
  ChevronRight,
  Globe,
  LogOut,
  Mail,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
} from 'lucide-react-native';
import { ShedLogo } from '@/src/components/ShedLogo';
import { useAppAlert } from '@/src/context/AlertContext';
import { useAuth } from '@/src/context/AuthContext';
import {
  type AppLanguage,
  usePreferences,
} from '@/src/context/PreferencesContext';
import { isSupabaseConfigured, supabase } from '@/src/lib/supabase';

const LANG_OPTIONS: { code: AppLanguage; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'si', label: 'සිංහල' },
  { code: 'ta', label: 'தமிழ்' },
];

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || 'S').trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function ProfileScreen() {
  const { showAlert } = useAppAlert();
  const { user, profile, signOut } = useAuth();
  const { language, setLanguage, favoriteIds, t } = usePreferences();
  const [reportCount, setReportCount] = useState(0);

  useEffect(() => {
    if (!user || !isSupabaseConfigured) {
      setReportCount(0);
      return;
    }
    supabase
      .from('reports')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .then(({ count }) => {
        setReportCount(count ?? 0);
      });
  }, [user]);

  const handleSignOut = () => {
    showAlert({
      title: 'Sign Out?',
      message: 'Are you sure you want to sign out of ShedLK?',
      variant: 'warning',
      actions: [
        { label: 'Cancel', variant: 'secondary' },
        {
          label: 'Sign Out',
          variant: 'danger',
          onPress: async () => {
            await signOut();
          },
        },
      ],
    });
  };

  return (
    <View className="flex-1 bg-slate-100">
      {/* Navy Curved Hero Header */}
      <View className="bg-[#0A1D37] pt-14 pb-14 px-5 rounded-b-[32px]">
        <ShedLogo size="sm" subtitle={t('tagline')} />
      </View>

      <ScrollView
        className="flex-1 -mt-8"
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 36 }}
      >
        {user ? (
          <>
            {/* Overlapping Glass Profile Card */}
            <View className="bg-white/95 rounded-3xl p-5 border border-white shadow-lg mb-4">
              <View className="flex-row items-center gap-4">
                <View className="w-16 h-16 rounded-full bg-[#0A1D37] border-2 border-amber-500 items-center justify-center shadow-sm">
                  <Text className="text-amber-500 text-xl font-extrabold">
                    {getInitials(profile?.full_name, user.email)}
                  </Text>
                </View>

                <View className="flex-1">
                  <Text className="text-lg font-extrabold text-[#0A1D37]">
                    {profile?.full_name || 'ShedLK Member'}
                  </Text>
                  <View className="flex-row items-center gap-1 mt-0.5">
                    <Mail size={12} color="#64748B" />
                    <Text
                      numberOfLines={1}
                      className="text-xs text-slate-500 flex-1"
                    >
                      {user.email}
                    </Text>
                  </View>

                  <View
                    className={`flex-row items-center gap-1.5 px-2.5 py-0.5 rounded-full self-start mt-2 ${
                      profile?.role === 'shed_manager'
                        ? 'bg-emerald-100'
                        : 'bg-amber-100'
                    }`}
                  >
                    <ShieldCheck
                      size={12}
                      color={
                        profile?.role === 'shed_manager' ? '#059669' : '#D97706'
                      }
                    />
                    <Text
                      className={`text-[10px] font-extrabold ${
                        profile?.role === 'shed_manager'
                          ? 'text-emerald-700'
                          : 'text-amber-800'
                      }`}
                    >
                      {profile?.role === 'shed_manager'
                        ? 'Verified Shed Manager'
                        : 'Community Contributor'}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Quick Stats Row */}
            <View className="flex-row gap-3 mb-4">
              <View className="flex-1 bg-white/95 rounded-2xl p-4 border border-white shadow-sm flex-row items-center gap-3">
                <View className="w-10 h-10 rounded-xl bg-amber-100 items-center justify-center">
                  <Bookmark size={18} color="#D97706" fill="#F59E0B" />
                </View>
                <View>
                  <Text className="text-lg font-extrabold text-[#0A1D37]">
                    {favoriteIds.length}
                  </Text>
                  <Text className="text-[11px] font-semibold text-slate-500">
                    {t('savedOnly')} Sheds
                  </Text>
                </View>
              </View>

              <View className="flex-1 bg-white/95 rounded-2xl p-4 border border-white shadow-sm flex-row items-center gap-3">
                <View className="w-10 h-10 rounded-xl bg-blue-100 items-center justify-center">
                  <Award size={18} color="#2563EB" />
                </View>
                <View>
                  <Text className="text-lg font-extrabold text-[#0A1D37]">
                    {reportCount}
                  </Text>
                  <Text className="text-[11px] font-semibold text-slate-500">
                    Live Reports
                  </Text>
                </View>
              </View>
            </View>

            {/* Manager Dashboard Shortcut */}
            {profile?.role === 'shed_manager' ? (
              <Pressable
                onPress={() => router.push('/(manager)')}
                className="bg-amber-500 rounded-2xl p-4 flex-row items-center justify-between mb-4 shadow-sm active:scale-[0.98]"
              >
                <View className="flex-row items-center gap-3">
                  <View className="w-10 h-10 rounded-xl bg-[#0A1D37] items-center justify-center">
                    <ShieldCheck size={20} color="#F59E0B" />
                  </View>
                  <View>
                    <Text className="text-sm font-extrabold text-[#0A1D37]">
                      Shed Manager Dashboard
                    </Text>
                    <Text className="text-[11px] text-[#0A1D37]/80 font-medium">
                      Manage stock, bowser ETA & queue
                    </Text>
                  </View>
                </View>
                <ChevronRight size={20} color="#0A1D37" />
              </Pressable>
            ) : null}
          </>
        ) : (
          /* Guest Welcome Glass Card */
          <View className="bg-white/95 rounded-3xl p-6 border border-white shadow-lg items-center mb-4">
            <View className="w-14 h-14 rounded-full bg-[#0A1D37] items-center justify-center mb-3">
              <Sparkles size={24} color="#F59E0B" />
            </View>
            <Text className="text-xl font-extrabold text-[#0A1D37] mb-1">
              Join ShedLK
            </Text>
            <Text className="text-xs text-slate-500 text-center mb-5 leading-5">
              Sign in to submit 100m geofenced fuel updates, track your
              contributions, and save favorite stations.
            </Text>

            <Pressable
              onPress={() => router.push('/(auth)/login')}
              className="w-full bg-amber-500 h-12 rounded-xl items-center justify-center mb-2.5 shadow-sm active:scale-[0.98]"
            >
              <Text className="text-[#0A1D37] font-extrabold text-sm">
                Login
              </Text>
            </Pressable>

            <Pressable
              onPress={() => router.push('/(auth)/register')}
              className="w-full border border-[#0A1D37] h-12 rounded-xl items-center justify-center active:bg-slate-50"
            >
              <Text className="text-[#0A1D37] font-bold text-sm">
                Create Account
              </Text>
            </Pressable>
          </View>
        )}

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

        {/* Sign Out CTA */}
        {user ? (
          <Pressable
            onPress={handleSignOut}
            className="bg-red-50 border border-red-200 h-12 rounded-2xl flex-row items-center justify-center gap-2 active:scale-[0.98]"
          >
            <LogOut size={17} color="#DC2626" />
            <Text className="text-red-600 font-extrabold text-sm">
              Sign Out
            </Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </View>
  );
}
