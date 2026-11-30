import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import {
  Check,
  ChevronLeft,
  Fuel,
  ShieldCheck,
  ThumbsUp,
  Users,
} from 'lucide-react-native';
import { ShedLogo } from '@/src/components/ShedLogo';
import { useAppAlert } from '@/src/context/AlertContext';
import { useAuth } from '@/src/context/AuthContext';
import { supabase } from '@/src/lib/supabase';
import type { QueueLevel } from '@/src/types/database';

const QUEUE_OPTIONS: {
  value: QueueLevel;
  title: string;
  subtitle: string;
  color: string;
  textColor: string;
}[] = [
  {
    value: 'No Queue',
    title: 'No Queue',
    subtitle: '0–5 mins',
    color: '#16A34A',
    textColor: 'text-green-600',
  },
  {
    value: 'Short (5-15 mins)',
    title: 'Short',
    subtitle: '5–15 mins',
    color: '#EAB308',
    textColor: 'text-amber-600',
  },
  {
    value: 'Medium (15-45 mins)',
    title: 'Medium',
    subtitle: '15–45 mins',
    color: '#F59E0B',
    textColor: 'text-amber-600',
  },
  {
    value: 'Long (45+ mins)',
    title: 'Long',
    subtitle: '45+ mins',
    color: '#DC2626',
    textColor: 'text-red-600',
  },
];

export default function UpdateQueueScreen() {
  const { showAlert } = useAppAlert();
  const { user, profile } = useAuth();
  const [selectedQueue, setSelectedQueue] = useState<QueueLevel>(
    'Medium (15-45 mins)'
  );
  const [saving, setSaving] = useState(false);

  const handleUpdateQueue = async () => {
    if (!user || !profile?.assigned_station_id) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('fuel_status')
        .update({
          queue_level: selectedQueue,
          is_verified: true,
          updated_by: user.id,
          updated_at: new Date().toISOString(),
        })
        .eq('station_id', profile.assigned_station_id)
        .eq('is_available', true);

      if (error) {
        showAlert({
          title: 'Update Failed',
          message: error.message,
          variant: 'error',
        });
        return;
      }

      showAlert({
        title: 'Queue Status Updated',
        message: `Official queue status is now set to "${selectedQueue}".`,
        variant: 'success',
        actions: [
          {
            label: 'Done',
            variant: 'primary',
            onPress: () => router.back(),
          },
        ],
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <View className="flex-1 bg-white">
      {/* Navy Header */}
      <View className="bg-[#0A1D37] pt-14 pb-5 px-4">
        <View className="flex-row items-center justify-between">
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <ChevronLeft size={24} color="#FFFFFF" />
          </Pressable>
          <ShedLogo
            size="sm"
            subtitle="Fuel Availability & Queue Tracker"
          />
          <View className="w-6" />
        </View>

        <View className="items-center mt-3">
          <View className="border border-slate-500 rounded-full px-3 py-1 flex-row items-center gap-1.5 bg-[#132B4C]">
            <ShieldCheck size={13} color="#F59E0B" />
            <Text className="text-white text-xs font-bold">
              Verified Shed Manager
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 20, paddingBottom: 36 }}
      >
        <Text className="text-2xl font-extrabold text-[#0A1D37]">
          Set queue status
        </Text>
        <Text className="text-xs text-slate-500 mt-1 mb-5">
          This official status is shown to drivers near your station.
        </Text>

        <View className="gap-3 mb-6">
          {QUEUE_OPTIONS.map((opt) => {
            const active = selectedQueue === opt.value;
            return (
              <Pressable
                key={opt.value}
                onPress={() => setSelectedQueue(opt.value)}
                className={`rounded-2xl p-4 border flex-row items-center justify-between ${
                  active
                    ? 'bg-amber-50 border-amber-400'
                    : 'bg-white border-slate-200'
                }`}
              >
                <View className="flex-row items-center gap-3.5">
                  <View
                    style={{ borderColor: opt.color }}
                    className="w-11 h-11 rounded-full border-2 items-center justify-center bg-white"
                  >
                    {opt.value === 'No Queue' ? (
                      <ThumbsUp size={18} color={opt.color} />
                    ) : (
                      <Users size={18} color={opt.color} />
                    )}
                  </View>

                  <View>
                    <Text className="text-base font-extrabold text-[#0A1D37]">
                      {opt.title}
                    </Text>
                    <Text className={`text-xs font-bold ${opt.textColor}`}>
                      {opt.subtitle}
                    </Text>
                    {active ? (
                      <View className="bg-amber-200 px-2.5 py-0.5 rounded-full self-start mt-1">
                        <Text className="text-[10px] font-bold text-[#0A1D37]">
                          Current official status
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </View>

                <View
                  className={`w-6 h-6 rounded-full items-center justify-center border ${
                    active
                      ? 'bg-amber-500 border-amber-500'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  {active ? <Check size={14} color="#FFFFFF" /> : null}
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Verified Divider */}
        <View className="flex-row items-center justify-center gap-1.5 mb-4">
          <ShieldCheck size={16} color="#0A1D37" />
          <Text className="text-xs font-extrabold text-[#0A1D37]">
            Verified by ShedLK
          </Text>
        </View>

        {/* Update CTA */}
        <Pressable
          onPress={handleUpdateQueue}
          disabled={saving}
          className="bg-amber-500 active:bg-amber-600 h-12 rounded-xl flex-row items-center justify-center gap-2 shadow-sm"
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Fuel size={18} color="#FFFFFF" />
              <Text className="text-white font-extrabold text-base">
                Update
              </Text>
            </>
          )}
        </Pressable>
      </ScrollView>
    </View>
  );
}
