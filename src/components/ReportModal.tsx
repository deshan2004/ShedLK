import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
} from 'react-native';
import * as Location from 'expo-location';
import { BlurView } from 'expo-blur';
import { MapPin, X } from 'lucide-react-native';
import { FUEL_TYPES, QUEUE_LEVELS } from '@/src/constants/fuel';
import { useAppAlert } from '@/src/context/AlertContext';
import { isSupabaseConfigured, supabase } from '@/src/lib/supabase';
import { GEOFENCE_RADIUS_METERS, isWithinGeofence } from '@/src/utils/geo';
import type { FuelType, QueueLevel, Station } from '@/src/types/database';

interface ReportModalProps {
  visible: boolean;
  station: Station | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function ReportModal({
  visible,
  station,
  onClose,
  onSuccess,
}: ReportModalProps) {
  const { showAlert } = useAppAlert();
  const [fuelType, setFuelType] = useState<FuelType>('Petrol 92');
  const [isAvailable, setIsAvailable] = useState(true);
  const [queueLevel, setQueueLevel] = useState<QueueLevel>('Short (5-15 mins)');
  const [submitting, setSubmitting] = useState(false);

  if (!station) return null;

  const handleSubmit = async () => {
    if (!isSupabaseConfigured) {
      showAlert({
        title: 'Preview Mode',
        message:
          'Connect your Supabase project in .env to submit live geofenced reports.',
        variant: 'info',
      });
      return;
    }

    setSubmitting(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        showAlert({
          title: 'Location Required',
          message:
            'Please enable GPS location so ShedLK can verify you are at the fuel station.',
          variant: 'geofence',
        });
        return;
      }

      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const geofence = isWithinGeofence(
        pos.coords.latitude,
        pos.coords.longitude,
        station.latitude,
        station.longitude,
        GEOFENCE_RADIUS_METERS
      );

      if (!geofence.allowed) {
        showAlert({
          title: 'Too Far From Station',
          message: `You are ${geofence.distanceMeters}m away from ${station.name}. To prevent fake reports, you must be within ${GEOFENCE_RADIUS_METERS}m of the station to submit an update.`,
          variant: 'geofence',
        });
        return;
      }

      const { error } = await supabase.from('reports').insert({
        station_id: station.id,
        fuel_type: fuelType,
        is_available: isAvailable,
        queue_level: isAvailable ? queueLevel : 'No Queue',
        user_lat: pos.coords.latitude,
        user_lng: pos.coords.longitude,
      });

      if (error) {
        showAlert({
          title: 'Submission Failed',
          message: error.message,
          variant: 'error',
        });
        return;
      }

      showAlert({
        title: 'Report Published!',
        message: 'Live station status has been updated for everyone nearby.',
        variant: 'success',
        actions: [
          {
            label: 'Done',
            variant: 'primary',
            onPress: () => {
              onSuccess();
              onClose();
            },
          },
        ],
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-[#061224]/55 justify-end">
        <BlurView
          intensity={20}
          tint="dark"
          style={{ position: 'absolute', inset: 0 }}
        />
        <View className="bg-white/95 rounded-t-3xl p-6 max-h-[85%] border-t border-white/80">
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-lg font-extrabold text-[#0A1D37]">
              Report Live Status
            </Text>
            <Pressable
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
            >
              <X size={16} color="#0A1D37" />
            </Pressable>
          </View>

          <View className="flex-row items-center gap-1.5 mb-5">
            <MapPin size={14} color="#F59E0B" />
            <Text className="text-xs text-slate-500">
              {station.name} (100m GPS geofence verified)
            </Text>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Fuel Type */}
            <Text className="text-xs font-bold text-[#0A1D37] mb-2">
              Fuel Type
            </Text>
            <View className="flex-row flex-wrap gap-2 mb-5">
              {FUEL_TYPES.map((type) => {
                const active = fuelType === type;
                return (
                  <Pressable
                    key={type}
                    onPress={() => setFuelType(type)}
                    className={`px-3.5 py-2 rounded-xl border ${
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

            {/* Availability */}
            <View className="flex-row items-center justify-between bg-slate-50 border border-slate-200 rounded-xl p-3.5 mb-5">
              <View>
                <Text className="text-sm font-bold text-[#0A1D37]">
                  Fuel Available?
                </Text>
                <Text className="text-xs text-slate-500">
                  Toggle off if currently out of stock
                </Text>
              </View>
              <Switch
                value={isAvailable}
                onValueChange={setIsAvailable}
                trackColor={{ false: '#CBD5E1', true: '#16A34A' }}
              />
            </View>

            {/* Queue Level */}
            {isAvailable ? (
              <>
                <Text className="text-xs font-bold text-[#0A1D37] mb-2">
                  Current Queue Length
                </Text>
                <View className="gap-2 mb-6">
                  {QUEUE_LEVELS.map((level) => {
                    const active = queueLevel === level;
                    return (
                      <Pressable
                        key={level}
                        onPress={() => setQueueLevel(level)}
                        className={`px-4 py-3 rounded-xl border ${
                          active
                            ? 'bg-amber-50 border-amber-500'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <Text
                          className={`text-sm font-semibold ${
                            active ? 'text-[#0A1D37]' : 'text-slate-600'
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

            <Pressable
              onPress={handleSubmit}
              disabled={submitting}
              className="bg-amber-500 h-12 rounded-xl items-center justify-center mb-4"
            >
              {submitting ? (
                <ActivityIndicator color="#0A1D37" />
              ) : (
                <Text className="text-[#0A1D37] font-extrabold text-base">
                  Submit Verified Report
                </Text>
              )}
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
