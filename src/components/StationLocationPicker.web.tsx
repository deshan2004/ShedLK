import React from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { MapPin } from 'lucide-react-native';

interface StationLocationPickerProps {
  cityQuery: string;
  latitude: number | null;
  longitude: number | null;
  onSelectLocation: (lat: number, lng: number) => void;
}

export function StationLocationPicker({
  latitude,
  longitude,
  onSelectLocation,
}: StationLocationPickerProps) {
  return (
    <View className="mt-3.5 bg-slate-50 border border-slate-200 rounded-xl p-3">
      <View className="flex-row items-center gap-1.5 mb-2">
        <MapPin size={14} color="#F59E0B" />
        <Text className="text-xs font-bold text-[#0A1D37]">
          Station Coordinates
        </Text>
      </View>

      <View className="flex-row gap-2">
        <TextInput
          className="flex-1 border border-slate-200 rounded-lg px-2.5 h-9 text-xs bg-white"
          placeholder="Latitude (e.g. 6.9061)"
          keyboardType="numeric"
          value={latitude !== null ? String(latitude) : ''}
          onChangeText={(v) => {
            const parsed = parseFloat(v);
            if (!Number.isNaN(parsed)) {
              onSelectLocation(parsed, longitude ?? 79.8612);
            }
          }}
        />
        <TextInput
          className="flex-1 border border-slate-200 rounded-lg px-2.5 h-9 text-xs bg-white"
          placeholder="Longitude (e.g. 79.9612)"
          keyboardType="numeric"
          value={longitude !== null ? String(longitude) : ''}
          onChangeText={(v) => {
            const parsed = parseFloat(v);
            if (!Number.isNaN(parsed)) {
              onSelectLocation(latitude ?? 6.9271, parsed);
            }
          }}
        />
      </View>

      <Pressable
        onPress={() => onSelectLocation(6.9271, 79.8612)}
        className="mt-2 self-start"
      >
        <Text className="text-[11px] font-bold text-amber-600">
          Use Colombo Default (6.9271, 79.8612)
        </Text>
      </Pressable>
    </View>
  );
}
