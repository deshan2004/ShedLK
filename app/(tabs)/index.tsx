import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Bell, List, Map as MapIcon, Search, X } from 'lucide-react-native';
import { ShedLogo } from '@/src/components/ShedLogo';
import { FilterBar } from '@/src/components/FilterBar';
import { StationMap } from '@/src/components/StationMap';
import { StationList } from '@/src/components/StationList';
import { StationBottomSheet } from '@/src/components/StationBottomSheet';
import { ReportModal } from '@/src/components/ReportModal';
import { ShedManagerModal } from '@/src/components/ShedManagerModal';
import { useAppAlert } from '@/src/context/AlertContext';
import { useAuth } from '@/src/context/AuthContext';
import { usePreferences } from '@/src/context/PreferencesContext';
import { useLocation } from '@/src/hooks/useLocation';
import { useNearbyStations } from '@/src/hooks/useNearbyStations';
import type { FuelCompany, FuelType, Station } from '@/src/types/database';

export default function StationsScreen() {
  const { showAlert } = useAppAlert();
  const { user, profile } = useAuth();
  const { t } = usePreferences();
  const { location, refreshLocation } = useLocation();
  const { stations, loading, refetch } = useNearbyStations(location, 500);

  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [searchQuery, setSearchQuery] = useState('');
  const [focusRegion, setFocusRegion] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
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

  // Keep bottom sheet station synced with realtime updates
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

  const handleSearchSubmit = async () => {
    const q = searchQuery.trim();
    if (!q) {
      setFocusRegion(location);
      return;
    }

    if (filteredStations.length > 0) {
      setFocusRegion({
        latitude: filteredStations[0].latitude,
        longitude: filteredStations[0].longitude,
      });
      return;
    }

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&countrycodes=lk&limit=1&q=${encodeURIComponent(
          q
        )}`,
        { headers: { 'User-Agent': 'ShedLK/1.0' } }
      );
      const json = (await res.json()) as Array<{ lat: string; lon: string }>;
      if (json.length > 0) {
        setFocusRegion({
          latitude: parseFloat(json[0].lat),
          longitude: parseFloat(json[0].lon),
        });
      }
    } catch {
      // Ignore network errors on search pan
    }
  };

  return (
    <View className="flex-1 bg-white">
      {/* Top Navy Header (Canva Pages 3 & 4) */}
      <View className="bg-[#0A1D37] pt-12 pb-3.5 px-4">
        <View className="flex-row items-center justify-between mb-3">
          <ShedLogo size="sm" subtitle={t('tagline')} />

          <View className="relative">
            <Pressable
              onPress={refetch}
              className="w-9 h-9 rounded-full bg-[#132B4C] items-center justify-center"
            >
              <Bell size={18} color="#FFFFFF" />
            </Pressable>
            <View className="w-2.5 h-2.5 rounded-full bg-amber-500 absolute top-0.5 right-0.5 border border-[#0A1D37]" />
          </View>
        </View>

        {/* Search Bar (Available in both Map & List) */}
        <View className="flex-row items-center bg-white rounded-full px-3.5 h-10 mb-2">
          <Search size={16} color="#64748B" />
          <TextInput
            className="flex-1 ml-2 text-sm text-slate-900"
            placeholder={t('searchPlaceholder')}
            placeholderTextColor="#94A3B8"
            returnKeyType="search"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearchSubmit}
          />
          {searchQuery ? (
            <Pressable
              onPress={() => {
                setSearchQuery('');
                setFocusRegion(location);
              }}
              hitSlop={8}
            >
              <X size={15} color="#64748B" />
            </Pressable>
          ) : null}
        </View>

        {viewMode === 'list' ? (
          /* List Header: Nearby stations + Updated live + Map|List Toggle */
          <View className="flex-row items-center justify-between mt-1">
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
                onPress={() => setViewMode('map')}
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
        ) : null}
      </View>

      {/* Filter Bar */}
      <FilterBar
        selectedFuel={selectedFuel}
        onSelectFuel={setSelectedFuel}
        selectedCompany={selectedCompany}
        onSelectCompany={setSelectedCompany}
      />

      {/* Main Content */}
      {loading && stations.length === 0 ? (
        <View className="flex-1 items-center justify-center bg-slate-50">
          <ActivityIndicator size="large" color="#0A1D37" />
          <Text className="text-slate-500 text-xs font-semibold mt-3">
            Finding nearby fuel stations...
          </Text>
        </View>
      ) : viewMode === 'map' ? (
        <StationMap
          stations={filteredStations}
          userLocation={location}
          focusRegion={focusRegion}
          selectedFuel={selectedFuel}
          onSelectStation={setSelectedStation}
          onSwitchToList={() => setViewMode('list')}
          onRecenter={refreshLocation}
        />
      ) : (
        <StationList
          stations={filteredStations}
          userLocation={location}
          selectedFuel={selectedFuel}
          refreshing={loading}
          onRefresh={refetch}
          onSelectStation={setSelectedStation}
        />
      )}

      {/* Station Details Bottom Sheet */}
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

      {/* 100m Geofenced Community Report Modal */}
      <ReportModal
        visible={reportModalVisible}
        station={activeStation}
        onClose={() => setReportModalVisible(false)}
        onSuccess={refetch}
      />

      {/* Shed Manager Official Update Modal */}
      <ShedManagerModal
        visible={managerModalVisible}
        station={activeStation}
        onClose={() => setManagerModalVisible(false)}
        onSuccess={refetch}
      />
    </View>
  );
}
