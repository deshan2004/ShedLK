import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Fuel, MapPin, ShieldCheck } from 'lucide-react-native';
import { FUEL_COMPANIES, FUEL_TYPES, QUEUE_LEVELS } from '@/src/constants/fuel';
import { useAppAlert } from '@/src/context/AlertContext';
import { GEOFENCE_RADIUS_METERS } from '@/src/utils/geo';

export default function AdminSettingsScreen() {
  const { showAlert } = useAppAlert();
  const [radius, setRadius] = useState(String(GEOFENCE_RADIUS_METERS));
  const [rateLimit, setRateLimit] = useState('5');

  const handleSave = () => {
    showAlert({
      title: 'Settings Saved',
      message: `Geofence radius: ${radius}m • Max reports/day: ${rateLimit}.`,
      variant: 'success',
    });
  };

  return (
    <ScrollView
      className="flex-1 bg-slate-50"
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
    >
      <Text className="text-2xl font-extrabold text-[#0A1D37]">Settings</Text>
      <Text className="text-xs text-slate-500 mt-0.5 mb-5">
        Configure geofencing, fuel types, companies, and rate limits
      </Text>

      {/* Geofence Radius */}
      <View className="bg-white rounded-2xl p-5 border border-slate-200 mb-4">
        <View className="flex-row items-center gap-2 mb-1">
          <MapPin size={16} color="#F59E0B" />
          <Text className="text-sm font-extrabold text-[#0A1D37]">
            Geofence Radius
          </Text>
        </View>
        <Text className="text-xs text-slate-500 mb-3">
          Set the default geofence radius for community reports (Range: 50m –
          1000m).
        </Text>
        <View className="flex-row items-center border border-slate-200 rounded-xl px-3.5 h-10 bg-slate-50">
          <TextInput
            className="flex-1 text-sm font-bold text-[#0A1D37]"
            keyboardType="numeric"
            value={radius}
            onChangeText={setRadius}
          />
          <Text className="text-xs text-slate-400 font-bold">meters</Text>
        </View>
      </View>

      {/* Fuel Types */}
      <View className="bg-white rounded-2xl p-5 border border-slate-200 mb-4">
        <View className="flex-row items-center gap-2 mb-2">
          <Fuel size={16} color="#0A1D37" />
          <Text className="text-sm font-extrabold text-[#0A1D37]">
            Fuel Types
          </Text>
        </View>
        <View className="flex-row flex-wrap gap-2">
          {FUEL_TYPES.map((ft) => (
            <View
              key={ft}
              className="bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200"
            >
              <Text className="text-xs font-bold text-[#0A1D37]">{ft}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Fuel Companies */}
      <View className="bg-white rounded-2xl p-5 border border-slate-200 mb-4">
        <Text className="text-sm font-extrabold text-[#0A1D37] mb-2">
          Fuel Companies
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {FUEL_COMPANIES.map((c) => (
            <View
              key={c}
              className="bg-[#0A1D37] px-3 py-1.5 rounded-lg"
            >
              <Text className="text-xs font-bold text-white">{c}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Queue Level Definitions */}
      <View className="bg-white rounded-2xl p-5 border border-slate-200 mb-4">
        <Text className="text-sm font-extrabold text-[#0A1D37] mb-2">
          Queue Level Definitions
        </Text>
        <View className="gap-1.5">
          {QUEUE_LEVELS.map((q) => (
            <Text key={q} className="text-xs font-semibold text-slate-700">
              • {q}
            </Text>
          ))}
        </View>
      </View>

      {/* Report Rate Limit */}
      <View className="bg-white rounded-2xl p-5 border border-slate-200 mb-5">
        <View className="flex-row items-center gap-2 mb-1">
          <ShieldCheck size={16} color="#16A34A" />
          <Text className="text-sm font-extrabold text-[#0A1D37]">
            Report Rate Limit
          </Text>
        </View>
        <Text className="text-xs text-slate-500 mb-3">
          Limit the number of reports per user per day.
        </Text>
        <View className="flex-row items-center border border-slate-200 rounded-xl px-3.5 h-10 bg-slate-50">
          <TextInput
            className="flex-1 text-sm font-bold text-[#0A1D37]"
            keyboardType="numeric"
            value={rateLimit}
            onChangeText={setRateLimit}
          />
          <Text className="text-xs text-slate-400 font-bold">
            reports / day
          </Text>
        </View>
      </View>

      <Pressable
        onPress={handleSave}
        className="bg-amber-500 h-12 rounded-xl items-center justify-center"
      >
        <Text className="text-[#0A1D37] font-extrabold text-sm">
          Save Settings
        </Text>
      </Pressable>
    </ScrollView>
  );
}
