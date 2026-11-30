import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import {
  CheckCircle2,
  ChevronLeft,
  Clock,
  Fuel,
  Lock,
  Send,
  ShieldCheck,
} from 'lucide-react-native';
import { ShedLogo } from '@/src/components/ShedLogo';
import { FUEL_TYPES } from '@/src/constants/fuel';
import { useAppAlert } from '@/src/context/AlertContext';
import { useAuth } from '@/src/context/AuthContext';
import { supabase } from '@/src/lib/supabase';
import type { FuelType, QueueLevel } from '@/src/types/database';

type StockChoice = 'available' | 'low' | 'out_of_stock';

interface FuelDraft {
  choice: StockChoice;
  litres: string;
  note: string;
  queueLevel: QueueLevel;
}

export default function UpdateStockScreen() {
  const { showAlert } = useAppAlert();
  const { user, profile } = useAuth();
  const [saving, setSaving] = useState(false);
  const [drafts, setDrafts] = useState<Record<FuelType, FuelDraft>>({
    'Petrol 92': { choice: 'available', litres: '4,800 L', note: 'Normal supply', queueLevel: 'Short (5-15 mins)' },
    'Petrol 95': { choice: 'low', litres: '1,200 L', note: 'Fast moving', queueLevel: 'Medium (15-45 mins)' },
    'Auto Diesel': { choice: 'out_of_stock', litres: '', note: 'Awaiting next delivery', queueLevel: 'No Queue' },
    'Super Diesel': { choice: 'available', litres: '7,350 L', note: 'Sufficient stock', queueLevel: 'No Queue' },
    Kerosene: { choice: 'low', litres: '950 L', note: 'Medium demand', queueLevel: 'Short (5-15 mins)' },
  });

  useEffect(() => {
    if (!profile?.assigned_station_id) return;
    supabase
      .from('fuel_status')
      .select('*')
      .eq('station_id', profile.assigned_station_id)
      .then(({ data }) => {
        if (!data) return;
        setDrafts((prev) => {
          const next = { ...prev };
          for (const row of data) {
            const ft = row.fuel_type as FuelType;
            if (!next[ft]) continue;
            next[ft] = {
              ...next[ft],
              choice: !row.is_available
                ? 'out_of_stock'
                : row.queue_level === 'Long (45+ mins)'
                ? 'low'
                : 'available',
              queueLevel: row.queue_level as QueueLevel,
            };
          }
          return next;
        });
      });
  }, [profile?.assigned_station_id]);

  const setChoice = (fuel: FuelType, choice: StockChoice) => {
    setDrafts((prev) => ({
      ...prev,
      [fuel]: { ...prev[fuel], choice },
    }));
  };

  const handlePublishAll = async () => {
    if (!user || !profile?.assigned_station_id) return;

    setSaving(true);
    try {
      const nowIso = new Date().toISOString();
      const rows = FUEL_TYPES.map((fuel) => {
        const d = drafts[fuel];
        const isAvailable = d.choice !== 'out_of_stock';
        const queueLevel: QueueLevel =
          d.choice === 'out_of_stock'
            ? 'No Queue'
            : d.choice === 'low'
            ? 'Long (45+ mins)'
            : d.queueLevel === 'Long (45+ mins)'
            ? 'Short (5-15 mins)'
            : d.queueLevel;

        return {
          station_id: profile.assigned_station_id!,
          fuel_type: fuel,
          is_available: isAvailable,
          queue_level: queueLevel,
          is_verified: true,
          updated_by: user.id,
          updated_at: nowIso,
        };
      });

      const { error } = await supabase
        .from('fuel_status')
        .upsert(rows, { onConflict: 'station_id,fuel_type' });

      if (error) {
        showAlert({
          title: 'Publish Failed',
          message: error.message,
          variant: 'error',
        });
        return;
      }

      showAlert({
        title: 'Published Live!',
        message:
          'All official fuel statuses are now live with the Verified by ShedLK badge.',
        variant: 'success',
        actions: [
          {
            label: 'Back to Dashboard',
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
    <View className="flex-1 bg-slate-100">
      {/* Navy Header */}
      <View className="bg-[#0A1D37] pt-14 pb-3.5 px-4 flex-row items-center justify-between">
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <ChevronLeft size={24} color="#FFFFFF" />
        </Pressable>
        <ShedLogo size="sm" />
        <View className="border border-slate-600 rounded-lg px-2 py-1 flex-row items-center gap-1 bg-[#132B4C]">
          <ShieldCheck size={12} color="#F59E0B" />
          <Text className="text-[9px] font-bold text-white">
            Verified{'\n'}Shed Manager
          </Text>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text className="text-xl font-extrabold text-[#0A1D37]">
          Update official stock
        </Text>
        <Text className="text-xs text-slate-500 mt-0.5 mb-4">
          These statuses are published to users in real time.
        </Text>

        {FUEL_TYPES.map((fuel, idx) => {
          const d = drafts[fuel];
          return (
            <View
              key={fuel}
              className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-sm mb-3"
            >
              {/* Top Row */}
              <View className="flex-row items-center justify-between mb-2.5">
                <View className="flex-row items-center gap-2">
                  <View className="w-6 h-6 rounded-full bg-[#0A1D37] items-center justify-center">
                    <Text className="text-white text-xs font-extrabold">
                      {idx + 1}
                    </Text>
                  </View>
                  <Fuel size={16} color="#0A1D37" />
                  <Text className="text-sm font-extrabold text-[#0A1D37]">
                    {fuel}
                  </Text>
                </View>

                <View className="flex-row items-center gap-1">
                  <ShieldCheck size={13} color="#16A34A" />
                  <Text className="text-[10px] font-bold text-slate-600">
                    Verified by ShedLK
                  </Text>
                </View>
              </View>

              {/* 3-Way Segmented Status */}
              <View className="flex-row gap-1.5 mb-2.5">
                <Pressable
                  onPress={() => setChoice(fuel, 'available')}
                  className={`flex-1 py-2 rounded-lg border flex-row items-center justify-center gap-1 ${
                    d.choice === 'available'
                      ? 'bg-green-50 border-green-600'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      d.choice === 'available'
                        ? 'text-green-700'
                        : 'text-[#0A1D37]'
                    }`}
                  >
                    Available
                  </Text>
                  {d.choice === 'available' ? (
                    <CheckCircle2 size={13} color="#16A34A" />
                  ) : null}
                </Pressable>

                <Pressable
                  onPress={() => setChoice(fuel, 'low')}
                  className={`flex-1 py-2 rounded-lg border flex-row items-center justify-center gap-1 ${
                    d.choice === 'low'
                      ? 'bg-amber-50 border-amber-500'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      d.choice === 'low' ? 'text-amber-700' : 'text-[#0A1D37]'
                    }`}
                  >
                    Low
                  </Text>
                  {d.choice === 'low' ? (
                    <CheckCircle2 size={13} color="#F59E0B" />
                  ) : null}
                </Pressable>

                <Pressable
                  onPress={() => setChoice(fuel, 'out_of_stock')}
                  className={`flex-1 py-2 rounded-lg border flex-row items-center justify-center gap-1 ${
                    d.choice === 'out_of_stock'
                      ? 'bg-red-50 border-red-600'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      d.choice === 'out_of_stock'
                        ? 'text-red-600'
                        : 'text-[#0A1D37]'
                    }`}
                  >
                    Out of stock
                  </Text>
                  {d.choice === 'out_of_stock' ? (
                    <CheckCircle2 size={13} color="#DC2626" />
                  ) : null}
                </Pressable>
              </View>

              {/* Optional Litres & Note */}
              <View className="flex-row gap-2">
                <TextInput
                  className="flex-1 border border-slate-200 rounded-lg px-2.5 h-8 text-xs text-slate-800 bg-slate-50"
                  placeholder="Litres (optional)"
                  placeholderTextColor="#94A3B8"
                  value={d.litres}
                  onChangeText={(val) =>
                    setDrafts((prev) => ({
                      ...prev,
                      [fuel]: { ...prev[fuel], litres: val },
                    }))
                  }
                />
                <TextInput
                  className="flex-1 border border-slate-200 rounded-lg px-2.5 h-8 text-xs text-slate-800 bg-slate-50"
                  placeholder="Note (optional)"
                  placeholderTextColor="#94A3B8"
                  value={d.note}
                  onChangeText={(val) =>
                    setDrafts((prev) => ({
                      ...prev,
                      [fuel]: { ...prev[fuel], note: val },
                    }))
                  }
                />
              </View>
            </View>
          );
        })}

        {/* Save & Publish CTA */}
        <Pressable
          onPress={handlePublishAll}
          disabled={saving}
          className="bg-amber-500 active:bg-amber-600 h-12 rounded-xl flex-row items-center justify-center gap-2 mt-2 shadow-sm"
        >
          {saving ? (
            <ActivityIndicator color="#0A1D37" />
          ) : (
            <>
              <Send size={16} color="#0A1D37" />
              <Text className="text-[#0A1D37] font-extrabold text-base">
                Save & Publish
              </Text>
            </>
          )}
        </Pressable>
      </ScrollView>

      {/* Bottom Verification Bar */}
      <View className="bg-[#0A1D37] px-4 py-3 flex-row items-center justify-between">
        <View className="flex-row items-center gap-1.5">
          <Lock size={12} color="#CBD5E1" />
          <Text className="text-[10px] text-slate-300">
            You are publishing as{' '}
            <Text className="text-amber-500 font-bold">
              Verified Shed Manager
            </Text>
          </Text>
        </View>
        <View className="flex-row items-center gap-1">
          <Clock size={12} color="#CBD5E1" />
          <Text className="text-[10px] text-slate-300 font-semibold">
            Real-time update
          </Text>
        </View>
      </View>
    </View>
  );
}
