import React, { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import {
  Calendar,
  Check,
  ChevronLeft,
  Clock,
  Droplet,
  Eye,
  Fuel,
  Save,
  ShieldCheck,
  Truck,
} from 'lucide-react-native';
import { ShedLogo } from '@/src/components/ShedLogo';
import { FUEL_TYPES } from '@/src/constants/fuel';
import { useAppAlert } from '@/src/context/AlertContext';
import { useAuth } from '@/src/context/AuthContext';
import { supabase } from '@/src/lib/supabase';
import type { FuelType } from '@/src/types/database';

type BowserStatus = 'Scheduled' | 'On the way' | 'Arrived' | 'Delayed';
const BOWSER_STATUSES: BowserStatus[] = [
  'Scheduled',
  'On the way',
  'Arrived',
  'Delayed',
];

export default function UpdateBowserScreen() {
  const { showAlert } = useAppAlert();
  const { user, profile } = useAuth();
  const [etaDate, setEtaDate] = useState<Date>(
    new Date(Date.now() + 3 * 3600 * 1000)
  );
  const [selectedFuels, setSelectedFuels] = useState<FuelType[]>([
    'Petrol 92',
    'Auto Diesel',
  ]);
  const [quantity, setQuantity] = useState('13,200 L');
  const [bowserStatus, setBowserStatus] = useState<BowserStatus>('Scheduled');
  const [showDatePicker, setShowDatePicker] = useState(Platform.OS === 'ios');
  const [showTimePicker, setShowTimePicker] = useState(Platform.OS === 'ios');
  const [saving, setSaving] = useState(false);

  const toggleFuel = (fuel: FuelType) => {
    setSelectedFuels((prev) =>
      prev.includes(fuel) ? prev.filter((f) => f !== fuel) : [...prev, fuel]
    );
  };

  const formattedTime = etaDate.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
  const isToday = etaDate.toDateString() === new Date().toDateString();
  const formattedDay = isToday
    ? 'Today'
    : etaDate.toLocaleDateString([], { month: 'short', day: 'numeric' });

  const handleSaveEta = async () => {
    if (!user || !profile?.assigned_station_id) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('stations')
        .update({
          next_bowser_eta: etaDate.toISOString(),
          bowser_eta_updated_by: user.id,
          bowser_eta_updated_at: new Date().toISOString(),
        })
        .eq('id', profile.assigned_station_id);

      if (error) {
        showAlert({
          title: 'Save Failed',
          message: error.message,
          variant: 'error',
        });
        return;
      }

      showAlert({
        title: 'Bowser ETA Saved!',
        message: `Users will now see: Next Bowser: ${formattedDay} at ${formattedTime}`,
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
      <View className="bg-[#0A1D37] pt-14 pb-4 px-4">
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
        <View className="flex-row items-center justify-center gap-1.5 mt-2">
          <ShieldCheck size={14} color="#F59E0B" />
          <Text className="text-amber-500 text-xs font-bold">
            Verified Shed Manager
          </Text>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 18, paddingBottom: 36 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text className="text-2xl font-extrabold text-[#0A1D37]">
          Update next bowser
        </Text>
        <Text className="text-xs text-slate-500 mt-1 mb-5">
          Keep your customers informed with accurate ETA updates.
        </Text>

        {/* Date & Time Pickers */}
        <View className="flex-row gap-3 mb-5">
          <View className="flex-1 border border-slate-200 rounded-2xl p-3 bg-slate-50">
            <Text className="text-xs font-bold text-[#0A1D37] mb-1.5">
              Date
            </Text>
            {Platform.OS === 'android' ? (
              <Pressable
                onPress={() => setShowDatePicker(true)}
                className="flex-row items-center gap-2 py-1"
              >
                <Calendar size={16} color="#0A1D37" />
                <Text className="text-sm font-semibold text-[#0A1D37]">
                  {formattedDay}
                </Text>
              </Pressable>
            ) : null}
            {showDatePicker ? (
              <DateTimePicker
                value={etaDate}
                mode="date"
                minimumDate={new Date()}
                onChange={(_e, selected) => {
                  if (Platform.OS === 'android') setShowDatePicker(false);
                  if (selected) {
                    const updated = new Date(etaDate);
                    updated.setFullYear(
                      selected.getFullYear(),
                      selected.getMonth(),
                      selected.getDate()
                    );
                    setEtaDate(updated);
                  }
                }}
              />
            ) : null}
          </View>

          <View className="flex-1 border border-slate-200 rounded-2xl p-3 bg-slate-50">
            <Text className="text-xs font-bold text-[#0A1D37] mb-1.5">
              Time
            </Text>
            {Platform.OS === 'android' ? (
              <Pressable
                onPress={() => setShowTimePicker(true)}
                className="flex-row items-center gap-2 py-1"
              >
                <Clock size={16} color="#0A1D37" />
                <Text className="text-sm font-semibold text-[#0A1D37]">
                  {formattedTime}
                </Text>
              </Pressable>
            ) : null}
            {showTimePicker ? (
              <DateTimePicker
                value={etaDate}
                mode="time"
                onChange={(_e, selected) => {
                  if (Platform.OS === 'android') setShowTimePicker(false);
                  if (selected) {
                    const updated = new Date(etaDate);
                    updated.setHours(selected.getHours(), selected.getMinutes());
                    setEtaDate(updated);
                  }
                }}
              />
            ) : null}
          </View>
        </View>

        {/* Fuel types (multi-select) */}
        <Text className="text-xs font-bold text-[#0A1D37] mb-2">
          Fuel types{' '}
          <Text className="font-normal text-slate-500">
            (select one or more)
          </Text>
        </Text>
        <View className="flex-row flex-wrap gap-2 mb-5">
          {FUEL_TYPES.map((fuel) => {
            const active = selectedFuels.includes(fuel);
            return (
              <Pressable
                key={fuel}
                onPress={() => toggleFuel(fuel)}
                className={`px-3 py-2 rounded-xl border flex-row items-center gap-1.5 ${
                  active
                    ? 'bg-[#0A1D37] border-amber-500'
                    : 'bg-white border-slate-200'
                }`}
              >
                {active ? <Check size={13} color="#FFFFFF" /> : null}
                <Fuel size={13} color={active ? '#FFFFFF' : '#64748B'} />
                <Text
                  className={`text-xs font-bold ${
                    active ? 'text-white' : 'text-slate-700'
                  }`}
                >
                  {fuel}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Quantity in litres */}
        <Text className="text-xs font-bold text-[#0A1D37] mb-2">
          Quantity in litres
        </Text>
        <View className="flex-row items-center border border-slate-200 rounded-xl px-3.5 h-12 bg-slate-50 mb-5">
          <Droplet size={17} color="#0A1D37" />
          <TextInput
            className="flex-1 ml-2.5 text-sm font-semibold text-[#0A1D37]"
            placeholder="e.g. 13,200 L"
            placeholderTextColor="#94A3B8"
            value={quantity}
            onChangeText={setQuantity}
          />
        </View>

        {/* Status */}
        <Text className="text-xs font-bold text-[#0A1D37] mb-2">Status</Text>
        <View className="flex-row flex-wrap gap-2 mb-5">
          {BOWSER_STATUSES.map((st) => {
            const active = bowserStatus === st;
            return (
              <Pressable
                key={st}
                onPress={() => setBowserStatus(st)}
                className={`px-3 py-2 rounded-xl border ${
                  active
                    ? 'bg-[#0A1D37] border-amber-500'
                    : 'bg-white border-slate-200'
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    active ? 'text-white' : 'text-slate-700'
                  }`}
                >
                  {st}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Live User Preview Card */}
        <View className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5">
          <View className="flex-row items-center gap-1.5 pb-2.5 mb-3 border-b border-amber-200">
            <Eye size={14} color="#0A1D37" />
            <Text className="text-xs font-bold text-[#0A1D37]">
              How users will see it
            </Text>
          </View>

          <View className="flex-row items-center gap-3">
            <View className="w-11 h-11 rounded-full bg-[#0A1D37] items-center justify-center">
              <Truck size={20} color="#FFFFFF" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-extrabold text-[#0A1D37]">
                Next Bowser: {formattedDay} at {formattedTime}
              </Text>
              <View className="bg-green-100 px-2.5 py-0.5 rounded-full self-start mt-1 flex-row items-center gap-1">
                <ShieldCheck size={12} color="#16A34A" />
                <Text className="text-[10px] font-bold text-green-700">
                  Verified by ShedLK
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Save ETA CTA */}
        <Pressable
          onPress={handleSaveEta}
          disabled={saving}
          className="bg-amber-500 active:bg-amber-600 h-12 rounded-xl flex-row items-center justify-center gap-2 shadow-sm"
        >
          {saving ? (
            <ActivityIndicator color="#0A1D37" />
          ) : (
            <>
              <Save size={17} color="#0A1D37" />
              <Text className="text-[#0A1D37] font-extrabold text-base">
                Save ETA
              </Text>
            </>
          )}
        </Pressable>
      </ScrollView>
    </View>
  );
}
