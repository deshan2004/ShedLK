import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { MapPin, Plus, Search, X } from 'lucide-react-native';
import { FUEL_COMPANIES, FUEL_TYPES } from '@/src/constants/fuel';
import { useAppAlert } from '@/src/context/AlertContext';
import { supabase } from '@/src/lib/supabase';
import type { FuelCompany } from '@/src/types/database';

interface AdminStationRow {
  id: string;
  name: string;
  company: FuelCompany;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
}

export default function AdminStationsScreen() {
  const { showAlert } = useAppAlert();
  const [stations, setStations] = useState<AdminStationRow[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);

  // Add Station Form
  const [name, setName] = useState('');
  const [company, setCompany] = useState<FuelCompany>('CEYPETCO');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [lat, setLat] = useState('6.9271');
  const [lng, setLng] = useState('79.8612');
  const [saving, setSaving] = useState(false);

  const fetchStations = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from('stations')
        .select('id, name, company, address, city, latitude, longitude')
        .order('created_at', { ascending: false });
      setStations((data as AdminStationRow[]) ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStations();
  }, [fetchStations]);

  const handleCreateStation = async () => {
    const parsedLat = parseFloat(lat);
    const parsedLng = parseFloat(lng);

    if (
      !name.trim() ||
      !address.trim() ||
      !city.trim() ||
      Number.isNaN(parsedLat) ||
      Number.isNaN(parsedLng)
    ) {
      showAlert({
        title: 'Invalid Station Details',
        message: 'Please fill in Name, Address, City, Latitude, and Longitude.',
        variant: 'warning',
      });
      return;
    }

    setSaving(true);
    try {
      const { data: inserted, error } = await supabase
        .from('stations')
        .insert({
          name: name.trim(),
          company,
          address: address.trim(),
          city: city.trim(),
          latitude: parsedLat,
          longitude: parsedLng,
        })
        .select('id')
        .single();

      if (error) {
        showAlert({
          title: 'Create Failed',
          message: error.message,
          variant: 'error',
        });
        return;
      }

      if (inserted) {
        const fuelRows = FUEL_TYPES.map((ft) => ({
          station_id: inserted.id,
          fuel_type: ft,
          is_available: true,
          queue_level: 'No Queue',
          is_verified: true,
        }));
        await supabase.from('fuel_status').insert(fuelRows);
      }

      setModalVisible(false);
      setName('');
      setAddress('');
      setCity('');
      fetchStations();
      showAlert({
        title: 'Station Added!',
        message: `${name.trim()} is now live on the ShedLK map.`,
        variant: 'success',
      });
    } finally {
      setSaving(false);
    }
  };

  const filtered = stations.filter((s) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      s.city.toLowerCase().includes(q) ||
      s.company.toLowerCase().includes(q)
    );
  });

  return (
    <View className="flex-1 bg-slate-50 p-5">
      <View className="flex-row items-center justify-between mb-4">
        <View>
          <Text className="text-2xl font-extrabold text-[#0A1D37]">
            Stations
          </Text>
          <Text className="text-xs text-slate-500">
            {stations.length} registered fuel stations
          </Text>
        </View>
        <Pressable
          onPress={() => setModalVisible(true)}
          className="bg-amber-500 px-4 py-2.5 rounded-xl flex-row items-center gap-1.5"
        >
          <Plus size={15} color="#0A1D37" />
          <Text className="text-[#0A1D37] text-xs font-extrabold">
            Add station
          </Text>
        </Pressable>
      </View>

      <View className="flex-row items-center bg-white border border-slate-200 rounded-xl px-3.5 h-10 mb-4">
        <Search size={15} color="#64748B" />
        <TextInput
          className="flex-1 ml-2 text-xs text-slate-900"
          placeholder="Search stations by name, city, or company..."
          placeholderTextColor="#94A3B8"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#0A1D37" className="my-10" />
      ) : (
        <ScrollView contentContainerStyle={{ gap: 10, paddingBottom: 30 }}>
          {filtered.map((s) => (
            <View
              key={s.id}
              className="bg-white rounded-2xl p-4 border border-slate-200 flex-row items-center justify-between"
            >
              <View className="flex-1 mr-3">
                <View className="flex-row items-center gap-2 mb-1">
                  <View className="bg-[#0A1D37] px-2 py-0.5 rounded-full">
                    <Text className="text-white text-[10px] font-bold">
                      {s.company}
                    </Text>
                  </View>
                  <Text className="text-xs font-semibold text-slate-500">
                    {s.city}
                  </Text>
                </View>
                <Text className="text-sm font-extrabold text-[#0A1D37]">
                  {s.name}
                </Text>
                <View className="flex-row items-center gap-1 mt-0.5">
                  <MapPin size={11} color="#94A3B8" />
                  <Text className="text-xs text-slate-500">{s.address}</Text>
                </View>
              </View>
              <Text className="text-[10px] font-mono text-slate-400">
                {s.latitude.toFixed(4)}, {s.longitude.toFixed(4)}
              </Text>
            </View>
          ))}
        </ScrollView>
      )}

      {/* Add Station Modal (Canva Admin Page 4) */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View className="flex-1 bg-black/50 items-center justify-center p-5">
          <View className="w-full max-w-[460px] bg-white rounded-3xl p-6">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-extrabold text-[#0A1D37]">
                Add station
              </Text>
              <Pressable onPress={() => setModalVisible(false)}>
                <X size={18} color="#0A1D37" />
              </Pressable>
            </View>

            <Text className="text-xs font-bold text-[#0A1D37] mb-1">
              Station name
            </Text>
            <TextInput
              className="border border-slate-200 rounded-xl px-3 h-10 text-xs mb-3 bg-slate-50"
              placeholder="e.g., Union Place Fuel Station"
              value={name}
              onChangeText={setName}
            />

            <Text className="text-xs font-bold text-[#0A1D37] mb-1">
              Company
            </Text>
            <View className="flex-row flex-wrap gap-1.5 mb-3">
              {FUEL_COMPANIES.map((c) => (
                <Pressable
                  key={c}
                  onPress={() => setCompany(c)}
                  className={`px-3 py-1.5 rounded-lg border ${
                    company === c
                      ? 'bg-[#0A1D37] border-[#0A1D37]'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <Text
                    className={`text-[11px] font-bold ${
                      company === c ? 'text-white' : 'text-slate-700'
                    }`}
                  >
                    {c}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text className="text-xs font-bold text-[#0A1D37] mb-1">
              Address
            </Text>
            <TextInput
              className="border border-slate-200 rounded-xl px-3 h-10 text-xs mb-3 bg-slate-50"
              placeholder="e.g., 123 Union Place, Colombo 02"
              value={address}
              onChangeText={setAddress}
            />

            <Text className="text-xs font-bold text-[#0A1D37] mb-1">City</Text>
            <TextInput
              className="border border-slate-200 rounded-xl px-3 h-10 text-xs mb-3 bg-slate-50"
              placeholder="e.g., Colombo"
              value={city}
              onChangeText={setCity}
            />

            <View className="flex-row gap-3 mb-5">
              <View className="flex-1">
                <Text className="text-xs font-bold text-[#0A1D37] mb-1">
                  Latitude
                </Text>
                <TextInput
                  className="border border-slate-200 rounded-xl px-3 h-10 text-xs bg-slate-50"
                  keyboardType="numeric"
                  value={lat}
                  onChangeText={setLat}
                />
              </View>
              <View className="flex-1">
                <Text className="text-xs font-bold text-[#0A1D37] mb-1">
                  Longitude
                </Text>
                <TextInput
                  className="border border-slate-200 rounded-xl px-3 h-10 text-xs bg-slate-50"
                  keyboardType="numeric"
                  value={lng}
                  onChangeText={setLng}
                />
              </View>
            </View>

            <View className="flex-row gap-2.5">
              <Pressable
                onPress={() => setModalVisible(false)}
                className="flex-1 border border-slate-300 h-11 rounded-xl items-center justify-center"
              >
                <Text className="text-[#0A1D37] font-bold text-xs">Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleCreateStation}
                disabled={saving}
                className="flex-1 bg-amber-500 h-11 rounded-xl items-center justify-center"
              >
                {saving ? (
                  <ActivityIndicator color="#0A1D37" />
                ) : (
                  <Text className="text-[#0A1D37] font-extrabold text-xs">
                    Save station
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
