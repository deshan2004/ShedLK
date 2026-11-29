import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { ShieldCheck, Truck, X } from 'lucide-react-native';
import { FUEL_TYPES, QUEUE_LEVELS } from '@/src/constants/fuel';
import { supabase } from '@/src/lib/supabase';
import { useAuth } from '@/src/context/AuthContext';
import type { FuelType, QueueLevel, Station } from '@/src/types/database';

interface ShedManagerModalProps {
  visible: boolean;
  station: Station | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function ShedManagerModal({
  visible,
  station,
  onClose,
  onSuccess,
}: ShedManagerModalProps) {
  const { user } = useAuth();
  const [fuelType, setFuelType] = useState<FuelType>('Petrol 92');
  const [isAvailable, setIsAvailable] = useState(true);
  const [queueLevel, setQueueLevel] = useState<QueueLevel>('No Queue');
  const [bowserDate, setBowserDate] = useState<Date>(
    new Date(Date.now() + 2 * 3600 * 1000)
  );
  const [showPicker, setShowPicker] = useState(Platform.OS === 'ios');
  const [saving, setSaving] = useState(false);

  if (!station) return null;

  const handleSaveOfficialStatus = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const { error: fuelError } = await supabase.from('fuel_status').upsert(
        {
          station_id: station.id,
          fuel_type: fuelType,
          is_available: isAvailable,
          queue_level: isAvailable ? queueLevel : 'No Queue',
          is_verified: true,
          updated_by: user.id,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'station_id,fuel_type' }
      );

      if (fuelError) {
        Alert.alert('Update Failed', fuelError.message);
        return;
      }

      const { error: stationError } = await supabase
        .from('stations')
        .update({
          next_bowser_eta: bowserDate.toISOString(),
          bowser_eta_updated_by: user.id,
          bowser_eta_updated_at: new Date().toISOString(),
        })
        .eq('id', station.id);

      if (stationError) {
        Alert.alert('Bowser ETA Failed', stationError.message);
        return;
      }

      Alert.alert(
        'Official Update Published',
        'Station status and Next Bowser ETA are now live with the Verified by ShedLK badge.'
      );
      onSuccess();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white rounded-t-3xl p-6 max-h-[88%]">
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-row items-center gap-2">
              <ShieldCheck size={20} color="#059669" />
              <Text className="text-lg font-extrabold text-[#0A1D37]">
                Manage Station
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
            >
              <X size={16} color="#0A1D37" />
            </Pressable>
          </View>

          <Text className="text-xs text-slate-500 mb-4">{station.name}</Text>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Official Fuel Type */}
            <Text className="text-xs font-bold text-[#0A1D37] mb-2">
              Fuel Type
            </Text>
            <View className="flex-row flex-wrap gap-2 mb-4">
              {FUEL_TYPES.map((type) => {
                const active = fuelType === type;
                return (
                  <Pressable
                    key={type}
                    onPress={() => setFuelType(type)}
                    className={`px-3 py-1.5 rounded-xl border ${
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
                      {type}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Official Stock Switch */}
            <View className="flex-row items-center justify-between bg-slate-50 border border-slate-200 rounded-xl p-3.5 mb-4">
              <Text className="text-sm font-bold text-[#0A1D37]">
                Official Stock Available
              </Text>
              <Switch
                value={isAvailable}
                onValueChange={setIsAvailable}
                trackColor={{ false: '#CBD5E1', true: '#059669' }}
              />
            </View>

            {/* Queue Level */}
            {isAvailable ? (
              <>
                <Text className="text-xs font-bold text-[#0A1D37] mb-2">
                  Queue Level
                </Text>
                <View className="flex-row flex-wrap gap-2 mb-4">
                  {QUEUE_LEVELS.map((level) => {
                    const active = queueLevel === level;
                    return (
                      <Pressable
                        key={level}
                        onPress={() => setQueueLevel(level)}
                        className={`px-3 py-2 rounded-xl border ${
                          active
                            ? 'bg-emerald-50 border-emerald-600'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <Text
                          className={`text-xs font-semibold ${
                            active ? 'text-emerald-800' : 'text-slate-600'
                          }`}
                        >
                          {level}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            ) : null}

            {/* Next Bowser ETA */}
            <View className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 mb-5">
              <View className="flex-row items-center justify-between mb-2">
                <View className="flex-row items-center gap-2">
                  <Truck size={16} color="#0A1D37" />
                  <Text className="text-xs font-bold text-[#0A1D37]">
                    Next Bowser ETA
                  </Text>
                </View>
                {Platform.OS === 'android' ? (
                  <Pressable
                    onPress={() => setShowPicker(true)}
                    className="bg-amber-500 px-3 py-1 rounded-lg"
                  >
                    <Text className="text-xs font-bold text-[#0A1D37]">
                      Pick Time
                    </Text>
                  </Pressable>
                ) : null}
              </View>

              {showPicker ? (
                <DateTimePicker
                  value={bowserDate}
                  mode="datetime"
                  display={Platform.OS === 'ios' ? 'compact' : 'default'}
                  minimumDate={new Date()}
                  onChange={(_event, selected) => {
                    if (Platform.OS === 'android') setShowPicker(false);
                    if (selected) setBowserDate(selected);
                  }}
                />
              ) : (
                <Text className="text-xs text-slate-700">
                  {bowserDate.toLocaleString()}
                </Text>
              )}
            </View>

            <Pressable
              onPress={handleSaveOfficialStatus}
              disabled={saving}
              className="bg-emerald-600 h-12 rounded-xl items-center justify-center mb-3"
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text className="text-white font-extrabold text-base">
                  Publish Official Update
                </Text>
              )}
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
