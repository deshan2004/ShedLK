import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SlidersHorizontal } from 'lucide-react-native';
import { FUEL_COMPANIES, FUEL_TYPES } from '@/src/constants/fuel';
import type { FuelCompany, FuelType } from '@/src/types/database';

interface FilterBarProps {
  selectedFuel: FuelType | null;
  onSelectFuel: (fuel: FuelType | null) => void;
  selectedCompany: FuelCompany | null;
  onSelectCompany: (company: FuelCompany | null) => void;
}

export function FilterBar({
  selectedFuel,
  onSelectFuel,
  selectedCompany,
  onSelectCompany,
}: FilterBarProps) {
  return (
    <View className="bg-white border-b border-slate-200 py-2.5 gap-2">
      {/* Row 1: Fuel Type */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 14, gap: 8, alignItems: 'center' }}
      >
        <Pressable
          onPress={() => onSelectFuel(null)}
          className="bg-[#0A1D37] px-3 py-1.5 rounded-full flex-row items-center gap-1.5"
        >
          <Text className="text-white text-xs font-bold">Fuel Type</Text>
          <SlidersHorizontal size={12} color="#FFFFFF" />
        </Pressable>

        {FUEL_TYPES.map((fuel) => {
          const active = selectedFuel === fuel;
          return (
            <Pressable
              key={fuel}
              onPress={() => onSelectFuel(active ? null : fuel)}
              className={`px-3.5 py-1.5 rounded-full border ${
                active
                  ? 'bg-amber-500 border-amber-500'
                  : 'bg-white border-slate-200'
              }`}
            >
              <Text
                className={`text-xs font-semibold ${
                  active ? 'text-[#0A1D37]' : 'text-slate-700'
                }`}
              >
                {fuel}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Row 2: Company */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 14, gap: 8, alignItems: 'center' }}
      >
        <Pressable
          onPress={() => onSelectCompany(null)}
          className="bg-[#0A1D37] px-3 py-1.5 rounded-full flex-row items-center gap-1.5"
        >
          <Text className="text-white text-xs font-bold">Company</Text>
          <SlidersHorizontal size={12} color="#FFFFFF" />
        </Pressable>

        {FUEL_COMPANIES.map((company) => {
          const active = selectedCompany === company;
          return (
            <Pressable
              key={company}
              onPress={() => onSelectCompany(active ? null : company)}
              className={`px-3.5 py-1.5 rounded-full border ${
                active
                  ? 'bg-amber-500 border-amber-500'
                  : 'bg-white border-slate-200'
              }`}
            >
              <Text
                className={`text-xs font-semibold ${
                  active ? 'text-[#0A1D37]' : 'text-slate-700'
                }`}
              >
                {company}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
