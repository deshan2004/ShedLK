import React, { useMemo, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { List, Map as MapIcon } from 'lucide-react-native';
import { ShedLogo } from '@/src/components/ShedLogo';
import { FilterBar } from '@/src/components/FilterBar';
import { StationList } from '@/src/components/StationList';
import { StationBottomSheet } from '@/src/components/StationBottomSheet';
import { ReportModal } from '@/src/components/ReportModal';
import { ShedManagerModal } from '@/src/components/ShedManagerModal';
import { useAuth } from '@/src/context/AuthContext';
import { useLocation } from '@/src/hooks/useLocation';
import { useNearbyStations } from '@/src/hooks/useNearbyStations';
import type { FuelCompany, FuelType, Station } from '@/src/types/database';

export default function StationsTabScreen() {
  const { user, profile } = useAuth();
  const { location } = useLocation();
  const { stations, loading, refetch } = useNearbyStations(location, 25);

  const [selectedFuel, setSelectedFuel] = useState<FuelType | null>(null);
  const [selectedCompany, setSelectedCompany] = useState<FuelCompany | null>(
    null
  );
  const [selectedStation, setSelectedStation] = useState<Station | null>(null);
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [managerModalVisible, setManagerModalVisible] = useState(false);

  const filteredStations = useMemo(() => {
    return stations.filter((station) => {
      if (selectedCompany && station.company !== selectedCompany) {
        return false;
      }
      if (selectedFuel) {
        const hasFuel = station.fuel_statuses.some(
          (fs) => fs.fuel_type === selectedFuel && fs.is_available
        );
        if (!hasFuel) return false;
      }
      return true;
    });
  }, [stations, selectedCompany, selectedFuel]);

  const activeStation = useMemo(() => {
    if (!selectedStation) return null;
    return stations.find((s) => s.id === selectedStation.id) ?? selectedStation;
  }, [stations, selectedStation]);

  const handleOpenReport = (station: Station) => {
    if (!user) {
      Alert.alert(
        'Sign In Required',
        'Please sign in to submit live fuel and queue updates.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Login', onPress: () => router.push('/(auth)/login') },
        ]
      );
      return;
    }
    setSelectedStation(station);
    setReportModalVisible(true);
  };

  const handleOpenManager = (station: Station) => {
    setSelectedStation(station);
    setManagerModalVisible(true);
  };

  return (
    <View className="flex-1 bg-white">
      {/* Navy Header */}
      <View className="bg-[#0A1D37] pt-12 pb-3.5 px-4">
        <View className="mb-3">
          <ShedLogo
            size="sm"
            subtitle="Fuel Availability & Queue Tracker"
          />
        </View>

        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-white text-xl font-extrabold">
              Nearby stations
            </Text>
            <View className="flex-row items-center gap-1.5 mt-0.5">
              <View className="w-2 h-2 rounded-full bg-green-500" />
              <Text className="text-slate-300 text-xs font-medium">
                Updated live
              </Text>
            </View>
          </View>

          <View className="flex-row bg-[#132B4C] rounded-full p-1 border border-slate-700">
            <Pressable
              onPress={() => router.navigate('/(tabs)')}
              className="px-3 py-1.5 rounded-full flex-row items-center gap-1"
            >
              <MapIcon size={13} color="#FFFFFF" />
              <Text className="text-white text-xs font-bold">Map</Text>
            </Pressable>
            <View className="bg-white px-3 py-1.5 rounded-full flex-row items-center gap-1">
              <List size={13} color="#0A1D37" />
              <Text className="text-[#0A1D37] text-xs font-bold">List</Text>
            </View>
          </View>
        </View>
      </View>

      <FilterBar
        selectedFuel={selectedFuel}
        onSelectFuel={setSelectedFuel}
        selectedCompany={selectedCompany}
        onSelectCompany={setSelectedCompany}
      />

      <StationList
        stations={filteredStations}
        selectedFuel={selectedFuel}
        refreshing={loading}
        onRefresh={refetch}
        onSelectStation={setSelectedStation}
      />

      <StationBottomSheet
        station={activeStation}
        isAssignedManager={
          Boolean(
            profile?.role === 'shed_manager' &&
              activeStation &&
              profile.assigned_station_id === activeStation.id
          )
        }
        onClose={() => setSelectedStation(null)}
        onOpenReport={handleOpenReport}
        onOpenManager={handleOpenManager}
      />

      <ReportModal
        visible={reportModalVisible}
        station={activeStation}
        onClose={() => setReportModalVisible(false)}
        onSuccess={refetch}
      />

      <ShedManagerModal
        visible={managerModalVisible}
        station={activeStation}
        onClose={() => setManagerModalVisible(false)}
        onSuccess={refetch}
      />
    </View>
  );
}
