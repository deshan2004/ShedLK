import React from 'react';
import { Text, View } from 'react-native';
import { Fuel } from 'lucide-react-native';

interface ShedLogoProps {
  size?: 'sm' | 'md' | 'lg';
  subtitle?: string;
}

export function ShedLogo({ size = 'md', subtitle }: ShedLogoProps) {
  const iconBox =
    size === 'lg' ? 'w-14 h-14' : size === 'sm' ? 'w-9 h-9' : 'w-11 h-11';
  const iconSize = size === 'lg' ? 28 : size === 'sm' ? 18 : 22;
  const textSize =
    size === 'lg' ? 'text-4xl' : size === 'sm' ? 'text-xl' : 'text-2xl';

  return (
    <View className={size === 'lg' ? 'items-center' : 'flex-row items-center gap-2.5'}>
      <View
        className={`${iconBox} rounded-full bg-amber-500 items-center justify-center shadow-md`}
      >
        <Fuel size={iconSize} color="#0A1D37" strokeWidth={2.4} />
      </View>
      <View className={size === 'lg' ? 'items-center mt-3' : ''}>
        <Text className={`${textSize} font-extrabold tracking-tight text-white`}>
          Shed<Text className="text-amber-500">LK</Text>
        </Text>
        {subtitle ? (
          <Text className="text-slate-300 text-xs font-medium mt-0.5">
            {subtitle}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
