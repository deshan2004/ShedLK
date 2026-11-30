import React, { useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { List, Map as MapIcon, Search, X } from 'lucide-react-native';
import { ShedLogo } from '@/src/components/ShedLogo';
import { FilterBar } from '@/src/components/FilterBar';
import { StationList } from '@/src/components/StationList';
import { StationBottomSheet } from '@/src/components/StationBottomSheet';
import { ReportModal } from '@/src/components/ReportModal';
import { ShedManagerModal } from '@/src/components/ShedManagerModal';
import { useAppAlert } from '@/src/context/AlertContext';
import { useAuth } from '@/src/context/AuthContext';
import { useLocation } from '@/src/hooks/useLocation';
import { useNearbyStations } from '@/src/hooks/useNearbyStations';
import type { FuelCompany, FuelType, Station } from '@/src/types/database';

export default function StationsTabScreen() {
  const { showAlert } = useAppAlert();
  const { user, profile } = useAuth();
  const { location } = useLocation();
  const { stations, loading, refetch } = useNearbyStations(location, 500);

  const [searchQuery, setSearchQuery] = useState('');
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
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matches =
          station.name.toLowerCase().includes(q) ||
          station.address.toLowerCase().includes(q) ||
          station.city.toLowerCase().includes(q) ||
          station.company.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [stations, selectedCompany, selectedFuel, searchQuery]);

  const activeStation = useMemo(() => {
    if (!selectedStation) return null;
    return stations.find((s) => s.id === selectedStation.id) ?? selectedStation;
  }, [stations, selectedStation]);

  const handleOpenReport = (station: Station) => {
    if (!user) {
      showAlert({
        title: 'Sign In Required',
        message: 'Please sign in to submit live fuel and queue updates.',
        variant: 'info',
        actions: [
          { label: 'Cancel', variant: 'secondary' },
          {
            label: 'Login',
            variant: 'primary',
            onPress: () => router.push('/(auth)/login'),
          },
        ],
      });
      return;
    }
    setSelectedStation(station);
    setReportModalVisible(true);
  };

  const handleOpenManager = (_station: Station) => {
    setSelectedStation(null);
    router.push('/(manager)');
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

        <View className="flex-row items-center bg-white rounded-full px-3.5 h-10 mb-2.5">
          <Search size={16} color="#64748B" />
          <TextInput
            className="flex-1 ml-2 text-sm text-slate-900"
            placeholder="Search station or area (e.g. Kandy, Malabe)"
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
              <X size={15} color="#64748B" />
            </Pressable>
          ) : null}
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
        userLocation={location}
        selectedFuel={selectedFuel}
        refreshing={loading}
        onRefresh={refetch}
        onSelectStation={setSelectedStation}
      />

      <StationBottomSheet
        station={activeStation}
        userLocation={location}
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
